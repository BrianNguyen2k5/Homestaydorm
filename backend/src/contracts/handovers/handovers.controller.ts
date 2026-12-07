import { Body, Controller, Param, Post, Put, UseGuards } from '@nestjs/common';
import { HandoversService } from './handovers.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('management')
export class HandoversController {
  constructor(private readonly handovers: HandoversService) {}

  @Post(':maHopDong/handover')
  completeHandover(
    @Param('maHopDong') maHopDong: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.handovers.completeHandover(maHopDong, body);
  }

  @Put(':maHopDong/handover')
  updateHandover(
    @Param('maHopDong') maHopDong: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.handovers.updateHandover(maHopDong, body);
  }
}
