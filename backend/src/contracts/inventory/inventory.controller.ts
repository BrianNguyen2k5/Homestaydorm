import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('sale', 'management', 'staff')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get('rooms')
  getRooms() {
    return this.inventory.getRooms();
  }

  @StaffRoles('management')
  @Post('rooms/:maPhong/status')
  updateRoomMaintenance(@Param('maPhong') maPhong: string, @Body() body: any) {
    return this.inventory.updateRoomMaintenance(maPhong, body);
  }
}
