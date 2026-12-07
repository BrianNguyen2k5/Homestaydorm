import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CheckoutService } from './checkout.service';

@Controller('contracts')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @Get('checkout')
  getCheckoutRequests() {
    return this.checkout.getCheckoutRequests();
  }

  @Post('checkout')
  createCheckoutRequest(@Body() body: any) {
    return this.checkout.createCheckoutRequest(body);
  }

  @Post('checkout/:maPhieuTP/cancel')
  cancelCheckoutRequest(@Param('maPhieuTP') maPhieuTP: string) {
    return this.checkout.cancelCheckoutRequest(maPhieuTP);
  }

  @Post('checkout/:maPhieuTP/assets')
  recordCheckoutAssets(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkout.recordCheckoutAssets(maPhieuTP, body);
  }

  @Post('checkout/:maPhieuTP/discrepancy')
  createCheckoutDiscrepancy(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkout.createCheckoutDiscrepancy(maPhieuTP, body);
  }

  @Post('checkout/:maPhieuTP/confirm-discrepancy')
  confirmCheckoutDiscrepancy(@Param('maPhieuTP') maPhieuTP: string) {
    return this.checkout.confirmCheckoutDiscrepancy(maPhieuTP);
  }

  @Post('checkout/:maPhieuTP/pay')
  payCheckoutSettlement(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkout.payCheckoutSettlement(maPhieuTP, body);
  }

  @Post('checkout/:maPhieuTP/close')
  closeCheckoutRequest(
    @Param('maPhieuTP') maPhieuTP: string,
    @Body() body: any,
  ) {
    return this.checkout.closeCheckoutRequest(maPhieuTP, body);
  }
}
