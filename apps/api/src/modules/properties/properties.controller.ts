import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PropertyStatus, UserRole } from '@prisma/client';
import { Throttle } from '@nestjs/throttler';
import {
  AuthenticatedUser,
  CurrentUser,
  Public,
  Roles,
} from '../../common/decorators/auth.decorators';
import { OptionalJwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  CreatePropertyDto,
  RecordContactEventDto,
  UpdateAvailabilityDto,
  UpdatePropertyDto,
} from './properties.dto';
import { PropertiesService } from './properties.service';

@ApiTags('Properties')
@Controller('properties')
export class PublicPropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':slug')
  @ApiOperation({ summary: 'Get a publicly approved property listing by slug' })
  async getBySlug(
    @Param('slug') slug: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    return {
      success: true,
      data: await this.propertiesService.getPublicPropertyBySlug(slug, user?.id),
    };
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post(':id/contact-event')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Track anonymous call or WhatsApp button click' })
  async recordContactEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RecordContactEventDto,
  ) {
    return {
      success: true,
      data: await this.propertiesService.recordContactClick(id, dto),
    };
  }
}

@ApiTags('Owner Properties')
@ApiBearerAuth()
@Roles(UserRole.OWNER)
@Controller('owner/properties')
export class OwnerPropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get listing counts and contact metrics for the signed-in owner' })
  async getSummary(@CurrentUser() user: AuthenticatedUser) {
    return {
      success: true,
      data: await this.propertiesService.getOwnerSummary(user.id),
    };
  }

  @Get()
  @ApiQuery({ name: 'status', required: false, enum: PropertyStatus })
  @ApiOperation({ summary: 'List all properties owned by the signed-in owner' })
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('status', new ParseEnumPipe(PropertyStatus, { optional: true }))
    status?: PropertyStatus,
  ) {
    return {
      success: true,
      data: await this.propertiesService.listOwnerProperties(user.id, status),
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new draft property listing' })
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreatePropertyDto) {
    return {
      success: true,
      data: await this.propertiesService.createOwnerProperty(user.id, dto),
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single owner-owned property with moderation history' })
  async getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return {
      success: true,
      data: await this.propertiesService.getOwnerProperty(user.id, id),
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an owner-owned property listing' })
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePropertyDto,
  ) {
    return {
      success: true,
      data: await this.propertiesService.updateOwnerProperty(user.id, id, dto),
    };
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a draft or revised listing for admin review' })
  async submit(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return {
      success: true,
      data: await this.propertiesService.submitForReview(user.id, id),
    };
  }

  @Post(':id/pause')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Pause an approved listing so it is hidden from search' })
  async pause(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return {
      success: true,
      data: await this.propertiesService.pauseListing(user.id, id),
    };
  }

  @Post(':id/renew')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renew a paused, expired, or rented listing' })
  async renew(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return {
      success: true,
      data: await this.propertiesService.renewListing(user.id, id),
    };
  }

  @Post(':id/availability')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm availability status and open room count' })
  async updateAvailability(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAvailabilityDto,
  ) {
    return {
      success: true,
      data: await this.propertiesService.updateAvailability(user.id, id, dto),
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete (archive) an owner-owned draft or inactive listing' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return {
      success: true,
      data: await this.propertiesService.deleteOwnerProperty(user.id, id),
    };
  }
}
