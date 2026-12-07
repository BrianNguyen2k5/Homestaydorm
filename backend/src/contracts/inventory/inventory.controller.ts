import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { InventoryService } from './inventory.service';

@Controller('contracts')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get('rooms')
  getRooms() {
    return this.inventory.getRooms();
  }

  @Post('rooms/:maPhong/status')
  updateRoomMaintenance(@Param('maPhong') maPhong: string, @Body() body: any) {
    return this.inventory.updateRoomMaintenance(maPhong, body);
  }
}
