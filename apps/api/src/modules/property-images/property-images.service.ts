import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ImageStatus, PropertyStatus } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';
import { IMAGE_CONSTRAINTS, type UploadSignatureDto } from '@bodifind/contracts';
import { PrismaService } from '../../database/prisma.service';
import type { ConfirmImageDto, ReorderImagesDto } from './property-images.dto';

@Injectable()
export class PropertyImagesService {
  private readonly logger = new Logger(PropertyImagesService.name);
  private readonly cloudName?: string;
  private readonly apiKey?: string;
  private readonly apiSecret?: string;
  private readonly baseFolder: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    this.apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    this.apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    this.baseFolder = this.config.get<string>('CLOUDINARY_UPLOAD_FOLDER') || 'bodifind/properties';

    if (this.isConfigured()) {
      cloudinary.config({
        cloud_name: this.cloudName,
        api_key: this.apiKey,
        api_secret: this.apiSecret,
        secure: true,
      });
    }
  }

  isConfigured(): boolean {
    return Boolean(this.cloudName && this.apiKey && this.apiSecret);
  }

  async createUploadSignature(ownerId: string, propertyId: string): Promise<UploadSignatureDto> {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Image uploads require Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) configured on the backend.',
      );
    }

    await this.assertPropertyOwnership(ownerId, propertyId);

    const activeCount = await this.prisma.propertyImage.count({
      where: { propertyId, status: ImageStatus.ACTIVE },
    });
    if (activeCount >= IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY) {
      throw new BadRequestException(
        `Maximum of ${IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY} images allowed per listing.`,
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `${this.baseFolder}/${propertyId}`;
    const allowedFormats = IMAGE_CONSTRAINTS.ALLOWED_FORMATS.join(',');

    const paramsToSign = {
      timestamp,
      folder,
      allowed_formats: allowedFormats,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, this.apiSecret!);

    return {
      cloudName: this.cloudName!,
      apiKey: this.apiKey!,
      timestamp,
      signature,
      folder,
      allowedFormats,
      maxFileSize: IMAGE_CONSTRAINTS.MAX_FILE_SIZE_BYTES,
    };
  }

  async confirmImageUpload(ownerId: string, propertyId: string, dto: ConfirmImageDto) {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException('Cloudinary is not configured on the backend.');
    }

    await this.assertPropertyOwnership(ownerId, propertyId);

    const expectedPrefix = `${this.baseFolder}/${propertyId}/`;
    if (!dto.publicId.startsWith(expectedPrefix)) {
      throw new BadRequestException('Uploaded asset path does not match this listing.');
    }

    const expectedHostPrefix = `https://res.cloudinary.com/${this.cloudName}/`;
    if (!dto.secureUrl.startsWith(expectedHostPrefix)) {
      throw new BadRequestException('Image URL must come from the configured Cloudinary account.');
    }

    if (dto.bytes > IMAGE_CONSTRAINTS.MAX_FILE_SIZE_BYTES) {
      throw new BadRequestException('Image exceeds the 8 MB maximum file size.');
    }

    if (!IMAGE_CONSTRAINTS.ALLOWED_FORMATS.includes(dto.format)) {
      throw new BadRequestException('Only JPEG, PNG, and WebP images are permitted.');
    }

    // Verify metadata directly against Cloudinary to prevent spoofed metadata
    try {
      const resource = (await cloudinary.api.resource(dto.publicId, {
        resource_type: 'image',
      })) as { format?: string; bytes?: number; width?: number; height?: number; secure_url?: string };

      const verifiedFormat = (resource.format || '').toLowerCase();
      if (!IMAGE_CONSTRAINTS.ALLOWED_FORMATS.includes(verifiedFormat as 'jpg' | 'jpeg' | 'png' | 'webp')) {
        await this.safeDestroy(dto.publicId);
        throw new BadRequestException('Uploaded file format is not allowed.');
      }
      if ((resource.bytes ?? 0) > IMAGE_CONSTRAINTS.MAX_FILE_SIZE_BYTES) {
        await this.safeDestroy(dto.publicId);
        throw new BadRequestException('Uploaded image exceeds the 8 MB limit.');
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.warn(
        `Cloudinary asset verification failed for ${dto.publicId}: ${error instanceof Error ? error.message : 'unknown'}`,
      );
      throw new BadRequestException('Could not verify uploaded image with storage provider.');
    }

    return this.prisma.$transaction(async (tx) => {
      const activeImages = await tx.propertyImage.findMany({
        where: { propertyId, status: ImageStatus.ACTIVE },
        orderBy: { sortOrder: 'asc' },
      });

      if (activeImages.length >= IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY) {
        throw new BadRequestException(
          `Maximum of ${IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY} active images allowed.`,
        );
      }

      const shouldBeCover = Boolean(dto.isCover) || activeImages.length === 0;
      if (shouldBeCover) {
        await tx.propertyImage.updateMany({
          where: { propertyId, status: ImageStatus.ACTIVE, isCover: true },
          data: { isCover: false },
        });
      }

      const maxSort = activeImages.reduce((max, img) => Math.max(max, img.sortOrder), -1);

      return tx.propertyImage.create({
        data: {
          propertyId,
          publicId: dto.publicId,
          secureUrl: dto.secureUrl,
          width: dto.width,
          height: dto.height,
          bytes: dto.bytes,
          format: dto.format,
          altText: dto.altText || null,
          isCover: shouldBeCover,
          sortOrder: maxSort + 1,
          status: ImageStatus.ACTIVE,
        },
        select: {
          id: true,
          publicId: true,
          secureUrl: true,
          width: true,
          height: true,
          format: true,
          isCover: true,
          sortOrder: true,
          status: true,
          altText: true,
        },
      });
    });
  }

  async reorderImages(ownerId: string, propertyId: string, dto: ReorderImagesDto) {
    await this.assertPropertyOwnership(ownerId, propertyId);

    const existing = await this.prisma.propertyImage.findMany({
      where: { propertyId, status: ImageStatus.ACTIVE },
      select: { id: true, isCover: true },
    });
    const validIds = new Set(existing.map((i) => i.id));

    for (const id of dto.orderedImageIds) {
      if (!validIds.has(id)) {
        throw new BadRequestException('One or more image IDs do not belong to this listing.');
      }
    }
    if (dto.coverImageId && !validIds.has(dto.coverImageId)) {
      throw new BadRequestException('Selected cover image does not belong to this listing.');
    }

    await this.prisma.$transaction(async (tx) => {
      for (let i = 0; i < dto.orderedImageIds.length; i++) {
        await tx.propertyImage.update({
          where: { id: dto.orderedImageIds[i] },
          data: { sortOrder: i },
        });
      }
      if (dto.coverImageId) {
        await tx.propertyImage.updateMany({
          where: { propertyId, status: ImageStatus.ACTIVE, isCover: true },
          data: { isCover: false },
        });
        await tx.propertyImage.update({
          where: { id: dto.coverImageId },
          data: { isCover: true },
        });
      }
    });

    return this.prisma.propertyImage.findMany({
      where: { propertyId, status: ImageStatus.ACTIVE },
      orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
      select: {
        id: true,
        publicId: true,
        secureUrl: true,
        width: true,
        height: true,
        format: true,
        isCover: true,
        sortOrder: true,
        status: true,
        altText: true,
      },
    });
  }

  async removeImage(ownerId: string, propertyId: string, imageId: string) {
    await this.assertPropertyOwnership(ownerId, propertyId);

    const image = await this.prisma.propertyImage.findFirst({
      where: { id: imageId, propertyId, status: ImageStatus.ACTIVE },
    });
    if (!image) {
      throw new NotFoundException('Image not found.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.propertyImage.update({
        where: { id: imageId },
        data: { status: ImageStatus.REMOVED, isCover: false },
      });

      if (image.isCover) {
        const next = await tx.propertyImage.findFirst({
          where: { propertyId, status: ImageStatus.ACTIVE, id: { not: imageId } },
          orderBy: { sortOrder: 'asc' },
        });
        if (next) {
          await tx.propertyImage.update({
            where: { id: next.id },
            data: { isCover: true },
          });
        }
      }
    });

    await this.safeDestroy(image.publicId);
    return { removed: true };
  }

  private async assertPropertyOwnership(ownerId: string, propertyId: string) {
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, status: { not: PropertyStatus.DELETED } },
      select: { id: true, ownerId: true },
    });
    if (!property) {
      throw new NotFoundException('Property not found.');
    }
    if (property.ownerId !== ownerId) {
      throw new ForbiddenException('You do not have permission to manage images for this listing.');
    }
  }

  private async safeDestroy(publicId: string): Promise<void> {
    if (!this.isConfigured()) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (error) {
      this.logger.warn(
        `Failed to delete Cloudinary asset ${publicId}: ${error instanceof Error ? error.message : 'unknown'}`,
      );
    }
  }
}
