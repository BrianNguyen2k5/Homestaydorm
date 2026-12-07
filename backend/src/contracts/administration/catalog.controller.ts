import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('staff')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('admin/services')
  getAdminServices() {
    return this.catalog.getAdminServices();
  }

  @Post('admin/services')
  createAdminService(@Body() body: any) {
    return this.catalog.createAdminService(body);
  }

  @Post('admin/services/:maDv')
  updateAdminService(@Param('maDv') maDv: string, @Body() body: any) {
    return this.catalog.updateAdminService(maDv, body);
  }

  @Delete('admin/services/:maDv')
  deleteAdminService(@Param('maDv') maDv: string) {
    return this.catalog.deleteAdminService(maDv);
  }

  @Get('admin/rules')
  getAdminRules() {
    return this.catalog.getAdminRules();
  }

  @Post('admin/rules')
  createAdminRule(@Body() body: any) {
    return this.catalog.createAdminRule(body);
  }

  @Post('admin/rules/:type/:code')
  updateAdminRule(
    @Param('type') type: string,
    @Param('code') code: string,
    @Body() body: any,
  ) {
    return this.catalog.updateAdminRule(type, code, body);
  }

  @Delete('admin/rules/:type/:code')
  deleteAdminRule(@Param('type') type: string, @Param('code') code: string) {
    return this.catalog.deleteAdminRule(type, code);
  }
}
