import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ContractsCheckoutService } from './contracts-checkout.service';

@Controller('contracts')
export class ContractsCheckoutController {
  constructor(private readonly checkoutService: ContractsCheckoutService) {}

  // 4. Checkout requests
  @Get('checkout')
  getCheckoutRequests() {
    return this.checkoutService.getCheckoutRequests();
  }

  @Post('checkout')
  createCheckoutRequest(@Body() body: any) {
    return this.checkoutService.createCheckoutRequest(body);
  }

  @Post('checkout/:maPhieuTP/cancel')
  cancelCheckoutRequest(@Param('maPhieuTP') maPhieuTP: string) {
    return this.checkoutService.cancelCheckoutRequest(maPhieuTP);
  }

  @Post('checkout/:maPhieuTP/assets')
  recordCheckoutAssets(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkoutService.recordCheckoutAssets(maPhieuTP, body);
  }

  @Post('checkout/:maPhieuTP/discrepancy')
  createCheckoutDiscrepancy(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkoutService.createCheckoutDiscrepancy(maPhieuTP, body);
  }

  @Post('checkout/:maPhieuTP/confirm-discrepancy')
  confirmCheckoutDiscrepancy(@Param('maPhieuTP') maPhieuTP: string) {
    return this.checkoutService.confirmCheckoutDiscrepancy(maPhieuTP);
  }

  @Post('checkout/:maPhieuTP/pay')
  payCheckoutSettlement(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkoutService.payCheckoutSettlement(maPhieuTP, body);
  }

  @Post('checkout/:maPhieuTP/close')
  closeCheckoutRequest(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkoutService.closeCheckoutRequest(maPhieuTP, body);
  }

  // 5. Rooms management
  @Get('rooms')
  getRooms() {
    return this.checkoutService.getRooms();
  }

  @Post('rooms/:maPhong/status')
  updateRoomMaintenance(@Param('maPhong') maPhong: string, @Body() body: any) {
    return this.checkoutService.updateRoomMaintenance(maPhong, body);
  }
}
