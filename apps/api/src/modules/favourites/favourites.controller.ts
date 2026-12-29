import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/auth.decorators';
import {
  getPublicEligiblePropertyWhere,
  mapPropertySummary,
  propertySummaryInclude,
} from '../../common/services/property-mapper';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('Favourites')
@ApiBearerAuth()
@Controller('me/favourites')
export class FavouritesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'List properties saved by the signed-in user' })
  async list(@CurrentUser() user: AuthenticatedUser) {
    const favs = await this.prisma.favourite.findMany({
      where: {
        userId: user.id,
        property: getPublicEligiblePropertyWhere(),
      },
      include: {
        property: {
          include: propertySummaryInclude,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: favs.map((f) => mapPropertySummary(f.property)),
    };
  }

  @Put(':propertyId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Save a property to favourites (idempotent)' })
  async add(
    @CurrentUser() user: AuthenticatedUser,
    @Param('propertyId', ParseUUIDPipe) propertyId: string,
  ) {
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, ...getPublicEligiblePropertyWhere() },
      select: { id: true },
    });
    if (!property) {
      throw new NotFoundException('Property not found or unavailable.');
    }

    await this.prisma.favourite.upsert({
      where: { userId_propertyId: { userId: user.id, propertyId } },
      update: {},
      create: { userId: user.id, propertyId },
    });

    return { success: true, data: { saved: true, propertyId } };
  }

  @Delete(':propertyId')
  @ApiOperation({ summary: 'Remove a property from favourites' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('propertyId', ParseUUIDPipe) propertyId: string,
  ) {
    await this.prisma.favourite.deleteMany({
      where: { userId: user.id, propertyId },
    });
    return { success: true, data: { saved: false, propertyId } };
  }
}
