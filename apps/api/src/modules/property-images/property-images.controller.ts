import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { ConfirmImageDto, ReorderImagesDto } from './property-images.dto';
import { PropertyImagesService } from './property-images.service';

@ApiTags('Property Images')
@ApiBearerAuth()
@Roles(UserRole.OWNER)
@Controller('owner/properties/:id/images')
export class PropertyImagesController {
  constructor(private readonly imagesService: PropertyImagesService) {}

  @Post('signature')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate constrained signed parameters for direct Cloudinary upload' })
  async getSignature(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) propertyId: string,
  ) {
    return {
      success: true,
      data: await this.imagesService.createUploadSignature(user.id, propertyId),
    };
  }

  @Post('confirm')
  @ApiOperation({ summary: 'Validate and store metadata for a completed Cloudinary upload' })
  async confirm(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) propertyId: string,
    @Body() dto: ConfirmImageDto,
  ) {
    return {
      success: true,
      data: await this.imagesService.confirmImageUpload(user.id, propertyId, dto),
    };
  }

  @Patch('order')
  @ApiOperation({ summary: 'Reorder property images and optionally select a new cover image' })
  async reorder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) propertyId: string,
    @Body() dto: ReorderImagesDto,
  ) {
    return {
      success: true,
      data: await this.imagesService.reorderImages(user.id, propertyId, dto),
    };
  }

  @Delete(':imageId')
  @ApiOperation({ summary: 'Remove an image from a property listing' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) propertyId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ) {
    return {
      success: true,
      data: await this.imagesService.removeImage(user.id, propertyId, imageId),
    };
  }
}
