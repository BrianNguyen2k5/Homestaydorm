import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('staff')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('admin/users')
  getAdminUsers() {
    return this.users.getAdminUsers();
  }

  @Post('admin/users')
  createAdminUser(@Body() body: any) {
    return this.users.createAdminUser(body);
  }

  @Post('admin/users/:maNd')
  updateAdminUser(@Param('maNd') maNd: string, @Body() body: any) {
    return this.users.updateAdminUser(maNd, body);
  }

  @Delete('admin/users/:maNd')
  deleteAdminUser(@Param('maNd') maNd: string) {
    return this.users.deleteAdminUser(maNd);
  }
}
