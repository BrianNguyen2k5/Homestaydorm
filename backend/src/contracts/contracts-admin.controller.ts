import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ContractsAdminService } from './contracts-admin.service';

@Controller('contracts')
export class ContractsAdminController {
  constructor(private readonly adminService: ContractsAdminService) {}

  // Admin: Users
  @Get('admin/users')
  getAdminUsers() {
    return this.adminService.getAdminUsers();
  }

  @Post('admin/users')
  createAdminUser(@Body() body: any) {
    return this.adminService.createAdminUser(body);
  }

  @Post('admin/users/:maNd')
  updateAdminUser(@Param('maNd') maNd: string, @Body() body: any) {
    return this.adminService.updateAdminUser(maNd, body);
  }

  @Delete('admin/users/:maNd')
  deleteAdminUser(@Param('maNd') maNd: string) {
    return this.adminService.deleteAdminUser(maNd);
  }

  // Admin: Rooms & Beds
  @Post('admin/rooms')
  createAdminRoom(@Body() body: any) {
    return this.adminService.createAdminRoom(body);
  }

  @Post('admin/rooms/:maPhong')
  updateAdminRoom(@Param('maPhong') maPhong: string, @Body() body: any) {
    return this.adminService.updateAdminRoom(maPhong, body);
  }

  @Delete('admin/rooms/:maPhong')
  deleteAdminRoom(@Param('maPhong') maPhong: string) {
    return this.adminService.deleteAdminRoom(maPhong);
  }

  @Post('admin/beds')
  createAdminBed(@Body() body: any) {
    return this.adminService.createAdminBed(body);
  }

  @Post('admin/beds/:maPhong/:sttGiuong')
  updateAdminBed(
    @Param('maPhong') maPhong: string,
    @Param('sttGiuong') sttGiuong: number,
    @Body() body: any,
  ) {
    return this.adminService.updateAdminBed(maPhong, sttGiuong, body);
  }

  @Delete('admin/beds/:maPhong/:sttGiuong')
  deleteAdminBed(
    @Param('maPhong') maPhong: string,
    @Param('sttGiuong') sttGiuong: number,
  ) {
    return this.adminService.deleteAdminBed(maPhong, sttGiuong);
  }

  // Admin: Assets
  @Get('admin/assets')
  getAdminAssets() {
    return this.adminService.getAdminAssets();
  }

  @Post('admin/assets')
  createAdminAsset(@Body() body: any) {
    return this.adminService.createAdminAsset(body);
  }

  @Post('admin/assets/assign')
  assignAdminAsset(@Body() body: any) {
    return this.adminService.assignAdminAsset(body);
  }

  @Post('admin/assets/unassign')
  unassignAdminAsset(@Body() body: any) {
    return this.adminService.unassignAdminAsset(body);
  }

  @Post('admin/assets/:maTaiSan')
  updateAdminAsset(@Param('maTaiSan') maTaiSan: string, @Body() body: any) {
    return this.adminService.updateAdminAsset(maTaiSan, body);
  }

  @Delete('admin/assets/:maTaiSan')
  deleteAdminAsset(@Param('maTaiSan') maTaiSan: string) {
    return this.adminService.deleteAdminAsset(maTaiSan);
  }

  @Post('admin/rooms/:maPhong/assets/:maTaiSan/:sttTaiSan/status')
  updateRoomAssetStatus(
    @Param('maPhong') maPhong: string,
    @Param('maTaiSan') maTaiSan: string,
    @Param('sttTaiSan') sttTaiSan: number,
    @Body() body: any,
  ) {
    return this.adminService.updateRoomAssetStatus(
      maPhong,
      maTaiSan,
      sttTaiSan,
      body,
    );
  }

  // Admin: Services
  @Get('admin/services')
  getAdminServices() {
    return this.adminService.getAdminServices();
  }

  @Post('admin/services')
  createAdminService(@Body() body: any) {
    return this.adminService.createAdminService(body);
  }

  @Post('admin/services/:maDv')
  updateAdminService(@Param('maDv') maDv: string, @Body() body: any) {
    return this.adminService.updateAdminService(maDv, body);
  }

  @Delete('admin/services/:maDv')
  deleteAdminService(@Param('maDv') maDv: string) {
    return this.adminService.deleteAdminService(maDv);
  }

  // Admin: Rules
  @Get('admin/rules')
  getAdminRules() {
    return this.adminService.getAdminRules();
  }

  @Post('admin/rules')
  createAdminRule(@Body() body: any) {
    return this.adminService.createAdminRule(body);
  }

  @Post('admin/rules/:type/:code')
  updateAdminRule(
    @Param('type') type: string,
    @Param('code') code: string,
    @Body() body: any,
  ) {
    return this.adminService.updateAdminRule(type, code, body);
  }

  @Delete('admin/rules/:type/:code')
  deleteAdminRule(@Param('type') type: string, @Param('code') code: string) {
    return this.adminService.deleteAdminRule(type, code);
  }
}
