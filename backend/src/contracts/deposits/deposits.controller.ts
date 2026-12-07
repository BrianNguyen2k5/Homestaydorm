import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { DepositsService } from './deposits.service';
import { DepositPaymentsService } from './deposit-payments.service';
import { DepositRefundsService } from './deposit-refunds.service';

@Controller('contracts')
export class DepositsController {
  constructor(
    private readonly deposits: DepositsService,
    private readonly payments: DepositPaymentsService,
    private readonly refunds: DepositRefundsService,
  ) {}

  @Get('deposits')
  getDeposits() {
    return this.deposits.getDeposits();
  }

  @Post('deposits')
  createDeposit(@Body() body: any) {
    return this.deposits.createDeposit(body);
  }

  @Put('deposits/:maPhieuDC')
  updateDeposit(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.deposits.updateDeposit(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/cancel')
  cancelDeposit(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.deposits.cancelDeposit(maPhieuDC, body);
  }

  @Post('deposits/cron-cleanup')
  cleanupExpiredDeposits() {
    return this.deposits.cleanupExpiredDeposits();
  }

  @Post('deposits/:maPhieuDC/amount')
  processDepositAmount(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.payments.processDepositAmount(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/pay')
  payDeposit(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.payments.payDeposit(maPhieuDC, body);
  }

  @Patch('deposits/:maPhieuDC/bill')
  updateDepositBill(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.payments.updateDepositBill(maPhieuDC, body.anhBill);
  }

  @Post('deposits/:maPhieuDC/approve')
  approveDepositBanking(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.payments.approveDepositBanking(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/reject')
  rejectDepositBanking(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.payments.rejectDepositBanking(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/refund')
  createRefundReport(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.refunds.createRefundReport(maPhieuDC, body);
  }

  @Get('refund-reports')
  getRefundReports() {
    return this.refunds.getRefundReports();
  }
}
