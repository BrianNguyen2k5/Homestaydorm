import { Body, Controller, Get, Param, Patch, Post, Put, UseInterceptors, UploadedFile, Query, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ContractsSaleService } from './contracts-sale.service';
import { SupabaseService } from '../supabase/supabase.service';

@Controller('contracts')
export class ContractsSaleController {
  constructor(
    private readonly saleService: ContractsSaleService,
    private readonly supabaseService: SupabaseService,
  ) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: any,
    @Query('bucket') bucket?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file để tải lên.');
    }
    console.log('Received file details:', {
      originalname: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      hasBuffer: !!file.buffer,
    });
    try {
      const uploadResult = await this.supabaseService.uploadFile(file, bucket || 'minh_chung_thanh_toan');
      return uploadResult;
    } catch (error: any) {
      console.error('Supabase upload error details:', error);
      throw new BadRequestException(`Lỗi Supabase upload: ${error.message}`);
    }
  }

  @Get('buckets')
  async listBuckets() {
    const { data, error } = await this.supabaseService.client.storage.listBuckets();
    if (error) {
      throw new BadRequestException(`Không thể lấy danh sách buckets: ${error.message}`);
    }
    return data;
  }

  // 1. Registrations
  @Get('registrations')
  getRegistrations() {
    return this.saleService.getRegistrations();
  }

  @Post('registrations')
  createRegistration(@Body() body: any) {
    return this.saleService.createRegistration(body);
  }

  @Post('registrations/:maPhieuDK/status')
  updateRegistrationStatus(
    @Param('maPhieuDK') maPhieuDK: string,
    @Body() body: any,
  ) {
    return this.saleService.updateRegistrationStatus(maPhieuDK, body);
  }

  @Put('registrations/:maPhieuDK')
  updateRegistration(
    @Param('maPhieuDK') maPhieuDK: string,
    @Body() body: any,
  ) {
    return this.saleService.updateRegistration(maPhieuDK, body);
  }

  // 2. Schedules
  @Get('schedules')
  getSchedules() {
    return this.saleService.getSchedules();
  }

  @Post('schedules')
  createSchedule(@Body() body: any) {
    return this.saleService.createSchedule(body);
  }

  @Post('schedules/:maLich/status')
  updateScheduleStatus(@Param('maLich') maLich: string, @Body() body: any) {
    return this.saleService.updateScheduleStatus(maLich, body);
  }

  // 3. Deposits
  @Get('deposits')
  getDeposits() {
    return this.saleService.getDeposits();
  }

  @Post('deposits')
  createDeposit(@Body() body: any) {
    return this.saleService.createDeposit(body);
  }

  @Put('deposits/:maPhieuDC')
  updateDeposit(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.saleService.updateDeposit(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/amount')
  processDepositAmount(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.saleService.processDepositAmount(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/pay')
  payDeposit(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.saleService.payDeposit(maPhieuDC, body);
  }

  @Patch('deposits/:maPhieuDC/bill')
  updateDepositBill(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.saleService.updateDepositBill(maPhieuDC, body.anhBill);
  }

  @Post('deposits/:maPhieuDC/approve')
  approveDepositBanking(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.saleService.approveDepositBanking(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/reject')
  rejectDepositBanking(
    @Param('maPhieuDC') maPhieuDC: string,
    @Body() body: any,
  ) {
    return this.saleService.rejectDepositBanking(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/cancel')
  cancelDeposit(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.saleService.cancelDeposit(maPhieuDC, body);
  }

  @Post('deposits/:maPhieuDC/refund')
  createRefundReport(@Param('maPhieuDC') maPhieuDC: string, @Body() body: any) {
    return this.saleService.createRefundReport(maPhieuDC, body);
  }

  @Get('refund-reports')
  getRefundReports() {
    return this.saleService.getRefundReports();
  }

  @Post('deposits/cron-cleanup')
  cleanupExpiredDeposits() {
    return this.saleService.cleanupExpiredDeposits();
  }
}
