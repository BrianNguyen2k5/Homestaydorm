import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ReceiptsService } from './receipts.service';

@Controller('contracts')
export class ReceiptsController {
  constructor(private readonly receipts: ReceiptsService) {}

  @Post(':maHopDong/initial-receipt')
  createInitialReceipt(
    @Param('maHopDong') maHopDong: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.receipts.createInitialReceipt(maHopDong, body);
  }

  @Post(':maHopDong/receipts/:sttKyThu/confirm')
  confirmReceipt(
    @Param('maHopDong') maHopDong: string,
    @Param('sttKyThu') sttKyThu: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.receipts.confirmReceipt(maHopDong, sttKyThu, body);
  }

  @Get(':maHopDong/receipts')
  getReceipts(@Param('maHopDong') maHopDong: string) {
    return this.receipts.getReceipts(maHopDong);
  }

  @Post(':maHopDong/receipts')
  createMonthlyReceipt(
    @Param('maHopDong') maHopDong: string,
    @Body() body: any,
  ) {
    return this.receipts.createMonthlyReceipt(maHopDong, body);
  }

  @Delete(':maHopDong/receipts/:sttKyThu')
  deleteReceipt(
    @Param('maHopDong') maHopDong: string,
    @Param('sttKyThu') sttKyThu: string,
  ) {
    return this.receipts.deleteReceipt(maHopDong, sttKyThu);
  }
}
