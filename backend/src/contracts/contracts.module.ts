import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { ContractsController } from './contracts.controller';
import { ContractsService } from './contracts.service';
import { ContractsAdminController } from './contracts-admin.controller';
import { ContractsAdminService } from './contracts-admin.service';
import { ContractsSaleController } from './contracts-sale.controller';
import { ContractsSaleService } from './contracts-sale.service';
import { ContractsCheckoutController } from './contracts-checkout.controller';
import { ContractsCheckoutService } from './contracts-checkout.service';

@Module({
  imports: [SupabaseModule],
  controllers: [
    ContractsAdminController,
    ContractsSaleController,
    ContractsCheckoutController,
    ContractsController,
  ],
  providers: [
    ContractsService,
    ContractsAdminService,
    ContractsSaleService,
    ContractsCheckoutService,
  ],
})
export class ContractsModule {}
