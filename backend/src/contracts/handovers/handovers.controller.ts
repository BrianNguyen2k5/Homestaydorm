import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { HandoversService } from './handovers.service';

@Controller('contracts')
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
