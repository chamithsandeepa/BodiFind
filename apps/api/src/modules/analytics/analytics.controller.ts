import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ContactChannel, UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('Analytics')
@ApiBearerAuth()
@Roles(UserRole.OWNER)
@Controller('owner/analytics')
export class AnalyticsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Get basic contact-click analytics for the signed-in owner' })
  async getOwnerAnalytics(@CurrentUser() user: AuthenticatedUser) {
    const [byChannel, byProperty] = await Promise.all([
      this.prisma.propertyContactEvent.groupBy({
        by: ['channel'],
        where: { property: { ownerId: user.id } },
        _count: { _all: true },
      }),
      this.prisma.property.findMany({
        where: { ownerId: user.id, status: { not: 'DELETED' } },
        select: {
          id: true,
          title: true,
          slug: true,
          viewCount: true,
          _count: { select: { contactEvents: true } },
        },
        orderBy: { viewCount: 'desc' },
        take: 10,
      }),
    ]);

    const phoneClicks =
      byChannel.find((c) => c.channel === ContactChannel.PHONE)?._count._all ?? 0;
    const whatsappClicks =
      byChannel.find((c) => c.channel === ContactChannel.WHATSAPP)?._count._all ?? 0;

    return {
      success: true,
      data: {
        totals: {
          phoneClicks,
          whatsappClicks,
          totalClicks: phoneClicks + whatsappClicks,
        },
        topProperties: byProperty.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          viewCount: p.viewCount,
          contactClicks: p._count.contactEvents,
        })),
      },
    };
  }
}
