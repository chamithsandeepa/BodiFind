import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PropertyStatus, ReportStatus, UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import {
  AdminListPropertiesQueryDto,
  AdminListUsersQueryDto,
  AdminOptionalNoteDto,
  ModerationReasonDto,
  UpdateReportAdminDto,
  UpdateUserStatusDto,
} from './moderation.dto';
import { ModerationService } from './moderation.service';

@ApiTags('Admin Moderation')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin')
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get marketplace moderation KPIs' })
  async overview() {
    return {
      success: true,
      data: await this.moderationService.getOverview(),
    };
  }

  @Get('properties')
  @ApiOperation({ summary: 'List properties for admin moderation' })
  async listProperties(@Query() query: AdminListPropertiesQueryDto) {
    const result = await this.moderationService.listProperties(query);
    return { success: true, data: result.items, meta: result.meta };
  }

  @Get('properties/:id')
  @ApiOperation({ summary: 'Inspect full listing details, history, and reports' })
  async getProperty(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, data: await this.moderationService.getPropertyDetail(id) };
  }

  @Post('properties/:id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve a listing for public search visibility' })
  async approve(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminOptionalNoteDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.transitionProperty(
        admin.id,
        id,
        PropertyStatus.APPROVED,
        'PROPERTY_APPROVED',
        dto.reason || 'Approved by moderator',
      ),
    };
  }

  @Post('properties/:id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject a listing with a mandatory moderation reason' })
  async reject(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ModerationReasonDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.transitionProperty(
        admin.id,
        id,
        PropertyStatus.REJECTED,
        'PROPERTY_REJECTED',
        dto.reason,
      ),
    };
  }

  @Post('properties/:id/request-changes')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request changes on a pending listing' })
  async requestChanges(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ModerationReasonDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.transitionProperty(
        admin.id,
        id,
        PropertyStatus.CHANGES_REQUESTED,
        'PROPERTY_CHANGES_REQUESTED',
        dto.reason,
      ),
    };
  }

  @Post('properties/:id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend a property listing with a mandatory reason' })
  async suspend(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ModerationReasonDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.transitionProperty(
        admin.id,
        id,
        PropertyStatus.SUSPENDED,
        'PROPERTY_SUSPENDED',
        dto.reason,
      ),
    };
  }

  @Post('properties/:id/archive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Archive (soft-delete) a property listing' })
  async archive(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ModerationReasonDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.transitionProperty(
        admin.id,
        id,
        PropertyStatus.DELETED,
        'PROPERTY_ARCHIVED',
        dto.reason,
      ),
    };
  }

  @Get('reports')
  @ApiQuery({ name: 'status', required: false, enum: ReportStatus })
  @ApiOperation({ summary: 'List submitted property reports' })
  async listReports(
    @Query('status', new ParseEnumPipe(ReportStatus, { optional: true })) status?: ReportStatus,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
  ) {
    const result = await this.moderationService.listReports(status, page ?? 1, 20);
    return { success: true, data: result.items, meta: result.meta };
  }

  @Patch('reports/:id')
  @ApiOperation({ summary: 'Review, resolve, or dismiss a listing report' })
  async updateReport(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateReportAdminDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.updateReport(admin.id, id, dto),
    };
  }

  @Get('users')
  @ApiOperation({ summary: 'Search and list marketplace users' })
  async listUsers(@Query() query: AdminListUsersQueryDto) {
    const result = await this.moderationService.listUsers(query);
    return { success: true, data: result.items, meta: result.meta };
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Suspend or reactivate a non-admin user account' })
  async updateUserStatus(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return {
      success: true,
      data: await this.moderationService.updateUserStatus(admin.id, id, dto),
    };
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Retrieve chronological admin audit logs' })
  async listAuditLogs(@Query('page', new ParseIntPipe({ optional: true })) page?: number) {
    const result = await this.moderationService.listAuditLogs(page ?? 1, 30);
    return { success: true, data: result.items, meta: result.meta };
  }
}
