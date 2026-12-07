import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ContractsService } from './contracts.service';

@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get()
  findAll(): Promise<unknown> {
    return this.contractsService.findAll();
  }

  @Get('lookup/customer')
  lookupCustomer(@Query('identity') identity: string): Promise<unknown> {
    return this.contractsService.lookupCustomer(identity);
  }

  @Post()
  create(@Body() body: unknown): Promise<unknown> {
    return this.contractsService.createContract(body);
  }

  @Post(':maHopDong/initial-receipt')
  createInitialReceipt(
    @Param('maHopDong') maHopDong: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.contractsService.createInitialReceipt(maHopDong, body);
  }

  @Post(':maHopDong/receipts/:sttKyThu/confirm')
  confirmReceipt(
    @Param('maHopDong') maHopDong: string,
    @Param('sttKyThu') sttKyThu: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.contractsService.confirmReceipt(maHopDong, sttKyThu, body);
  }

  @Get(':maHopDong/receipts')
  getReceipts(@Param('maHopDong') maHopDong: string) {
    return this.contractsService.getReceipts(maHopDong);
  }

  @Post(':maHopDong/receipts')
  createMonthlyReceipt(
    @Param('maHopDong') maHopDong: string,
    @Body() body: any,
  ) {
    return this.contractsService.createMonthlyReceipt(maHopDong, body);
  }

  @Delete(':maHopDong/receipts/:sttKyThu')
  deleteReceipt(
    @Param('maHopDong') maHopDong: string,
    @Param('sttKyThu') sttKyThu: string,
  ) {
    return this.contractsService.deleteReceipt(maHopDong, sttKyThu);
  }

  @Post(':maHopDong/handover')
  completeHandover(
    @Param('maHopDong') maHopDong: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.contractsService.completeHandover(maHopDong, body);
  }

  @Put(':maHopDong/handover')
  updateHandover(
    @Param('maHopDong') maHopDong: string,
    @Body() body: unknown,
  ): Promise<unknown> {
    return this.contractsService.updateHandover(maHopDong, body);
  }

  @Get(':maHopDong')
  async findOne(@Param('maHopDong') maHopDong: string): Promise<unknown> {
    const contract = await this.contractsService.findOne(maHopDong);

    if (!contract) {
      throw new NotFoundException(`Contract ${maHopDong} was not found`);
    }

    return contract;
  }
}
