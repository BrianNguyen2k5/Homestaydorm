import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RoomCatalogService } from './room-catalog.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('staff')
export class RoomCatalogController {
  constructor(private readonly rooms: RoomCatalogService) {}

  @Post('admin/rooms')
  createAdminRoom(@Body() body: any) {
    return this.rooms.createAdminRoom(body);
  }

  @Post('admin/rooms/:maPhong')
  updateAdminRoom(@Param('maPhong') maPhong: string, @Body() body: any) {
    return this.rooms.updateAdminRoom(maPhong, body);
  }

  @Delete('admin/rooms/:maPhong')
  deleteAdminRoom(@Param('maPhong') maPhong: string) {
    return this.rooms.deleteAdminRoom(maPhong);
  }

  @Post('admin/beds')
  createAdminBed(@Body() body: any) {
    return this.rooms.createAdminBed(body);
  }

  @Post('admin/beds/:maPhong/:sttGiuong')
  updateAdminBed(
    @Param('maPhong') maPhong: string,
    @Param('sttGiuong') sttGiuong: number,
    @Body() body: any,
  ) {
    return this.rooms.updateAdminBed(maPhong, sttGiuong, body);
  }

  @Delete('admin/beds/:maPhong/:sttGiuong')
  deleteAdminBed(
    @Param('maPhong') maPhong: string,
    @Param('sttGiuong') sttGiuong: number,
  ) {
    return this.rooms.deleteAdminBed(maPhong, sttGiuong);
  }
}
