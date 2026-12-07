import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('contracts')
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
