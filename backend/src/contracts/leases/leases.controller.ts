import {
  NotFoundException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LeaseQueriesService } from './lease-queries.service';
import { LeasesService } from './leases.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('sale', 'accounting', 'management')
export class LeasesController {
  constructor(
    private readonly leaseQueries: LeaseQueriesService,
    private readonly leases: LeasesService,
  ) {}

  @Get()
  findAll(): Promise<unknown> {
    return this.leaseQueries.findAll();
  }

  @StaffRoles('sale')
  @Get('lookup/customer')
  lookupCustomer(@Query('identity') identity: string): Promise<unknown> {
    return this.leaseQueries.lookupCustomer(identity);
  }

  @Get(':maHopDong')
  async findOne(@Param('maHopDong') maHopDong: string): Promise<unknown> {
    const contract = await this.leaseQueries.findOne(maHopDong);

    if (!contract) {
      throw new NotFoundException(`Contract ${maHopDong} was not found`);
    }

    return contract;
  }

  @StaffRoles('sale')
  @Post()
  create(@Body() body: unknown): Promise<unknown> {
    return this.leases.createContract(body);
  }
}
