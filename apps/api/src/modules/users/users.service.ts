import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { mapAuthUser } from '../auth/auth.service';
import type { UpdateProfileDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ownerProfile: true },
    });
    if (!user) throw new NotFoundException('User not found.');
    return mapAuthUser(user);
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ownerProfile: true },
    });
    if (!current) throw new NotFoundException('User not found.');

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone || null } : {}),
        },
      });

      if (current.role === UserRole.OWNER || current.ownerProfile) {
        await tx.ownerProfile.upsert({
          where: { userId },
          create: {
            userId,
            businessName: dto.businessName || null,
            whatsappNumber: dto.whatsappNumber || null,
            bio: dto.bio || null,
          },
          update: {
            ...(dto.businessName !== undefined ? { businessName: dto.businessName || null } : {}),
            ...(dto.whatsappNumber !== undefined
              ? { whatsappNumber: dto.whatsappNumber || null }
              : {}),
            ...(dto.bio !== undefined ? { bio: dto.bio || null } : {}),
          },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        include: { ownerProfile: true },
      });
    });

    return mapAuthUser(updated);
  }
}
