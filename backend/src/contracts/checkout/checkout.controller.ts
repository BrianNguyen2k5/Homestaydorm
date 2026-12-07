import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('management')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @StaffRoles('sale', 'accounting', 'management')
  @Get('checkout')
  getCheckoutRequests() {
    return this.checkout.getCheckoutRequests();
  }

  @StaffRoles('sale')
  @Post('checkout')
  createCheckoutRequest(@Body() body: any) {
    return this.checkout.createCheckoutRequest(body);
  }

  @StaffRoles('sale')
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

  @StaffRoles('accounting')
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

  @StaffRoles('accounting')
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
