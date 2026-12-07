import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { DepositsService } from './deposits.service';
import { DepositPaymentsService } from './deposit-payments.service';
import { DepositRefundsService } from './deposit-refunds.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('sale')
export class DepositsController {
  constructor(
    private readonly deposits: DepositsService,
    private readonly payments: DepositPaymentsService,
    private readonly refunds: DepositRefundsService,
  ) {}

  @StaffRoles('sale', 'accounting', 'management')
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

  @StaffRoles('staff')
  @Post('deposits/cron-cleanup')
  cleanupExpiredDeposits() {
    return this.deposits.cleanupExpiredDeposits();
  }

  @StaffRoles('accounting')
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

  @StaffRoles('management')
  @Post('deposits/:maPhieuDC/approve')
  approveDepositBanking(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.payments.approveDepositBanking(maPhieuDC, body);
  }

  @StaffRoles('management')
  @Post('deposits/:maPhieuDC/reject')
  rejectDepositBanking(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.payments.rejectDepositBanking(maPhieuDC, body);
  }

  @StaffRoles('accounting')
  @Post('deposits/:maPhieuDC/refund')
  createRefundReport(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.refunds.createRefundReport(maPhieuDC, body);
  }

  @StaffRoles('accounting')
  @Get('refund-reports')
  getRefundReports() {
    return this.refunds.getRefundReports();
  }
}
