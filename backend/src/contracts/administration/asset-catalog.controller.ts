import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AssetCatalogService } from './asset-catalog.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('staff')
export class AssetCatalogController {
  constructor(private readonly assets: AssetCatalogService) {}

  @StaffRoles('management', 'staff')
  @Get('admin/assets')
  getAdminAssets() {
    return this.assets.getAdminAssets();
  }

  @Post('admin/assets')
  createAdminAsset(@Body() body: any) {
    return this.assets.createAdminAsset(body);
  }

  @Post('admin/assets/assign')
  assignAdminAsset(@Body() body: any) {
    return this.assets.assignAdminAsset(body);
  }

  @Post('admin/assets/unassign')
  unassignAdminAsset(@Body() body: any) {
    return this.assets.unassignAdminAsset(body);
  }

  @Post('admin/assets/:maTaiSan')
  updateAdminAsset(@Param('maTaiSan') maTaiSan: string, @Body() body: any) {
    return this.assets.updateAdminAsset(maTaiSan, body);
  }

  @Delete('admin/assets/:maTaiSan')
  deleteAdminAsset(@Param('maTaiSan') maTaiSan: string) {
    return this.assets.deleteAdminAsset(maTaiSan);
  }

  @Post('admin/rooms/:maPhong/assets/:maTaiSan/:sttTaiSan/status')
  updateRoomAssetStatus(
    @Param('maPhong') maPhong: string,
    @Param('maTaiSan') maTaiSan: string,
    @Param('sttTaiSan') sttTaiSan: number,
    @Body() body: any,
  ) {
    return this.assets.updateRoomAssetStatus(
      maPhong,
      maTaiSan,
      sttTaiSan,
      body,
    );
  }
}
