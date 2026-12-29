import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/auth.decorators';
import { UpdateProfileDto } from './users.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('me')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get the currently signed-in user profile' })
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    return {
      success: true,
      data: await this.usersService.getMe(user.id),
    };
  }

  @Patch()
  @ApiOperation({ summary: 'Update profile details for the signed-in user' })
  async updateMe(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateProfileDto) {
    return {
      success: true,
      data: await this.usersService.updateMe(user.id, dto),
    };
  }
}
