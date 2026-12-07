import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { StaffGuard } from '../auth/staff.guard';
import { SupabaseModule } from '../supabase/supabase.module';
import { RegistrationsService } from './registrations/registrations.service';
import { ViewingSchedulesService } from './viewing-schedules/viewing-schedules.service';
import { DepositsService } from './deposits/deposits.service';
import { DepositPaymentsService } from './deposits/deposit-payments.service';
import { DepositRefundsService } from './deposits/deposit-refunds.service';
import { LeaseQueriesService } from './leases/lease-queries.service';
import { LeasesService } from './leases/leases.service';
import { ReceiptsService } from './receipts/receipts.service';
import { HandoversService } from './handovers/handovers.service';
import { CheckoutService } from './checkout/checkout.service';
import { InventoryService } from './inventory/inventory.service';
import { UsersService } from './administration/users.service';
import { RoomCatalogService } from './administration/room-catalog.service';
import { AssetCatalogService } from './administration/asset-catalog.service';
import { CatalogService } from './administration/catalog.service';
import { RegistrationsController } from './registrations/registrations.controller';
import { ViewingSchedulesController } from './viewing-schedules/viewing-schedules.controller';
import { DepositsController } from './deposits/deposits.controller';
import { PaymentEvidenceController } from './payment-evidence/payment-evidence.controller';
import { CheckoutController } from './checkout/checkout.controller';
import { InventoryController } from './inventory/inventory.controller';
import { ReceiptsController } from './receipts/receipts.controller';
import { HandoversController } from './handovers/handovers.controller';
import { UsersController } from './administration/users.controller';
import { RoomCatalogController } from './administration/room-catalog.controller';
import { AssetCatalogController } from './administration/asset-catalog.controller';
import { CatalogController } from './administration/catalog.controller';
import { LeasesController } from './leases/leases.controller';

@Module({
  imports: [AuthModule, SupabaseModule],
  controllers: [
    RegistrationsController,
    ViewingSchedulesController,
    DepositsController,
    PaymentEvidenceController,
    CheckoutController,
    InventoryController,
    ReceiptsController,
    HandoversController,
    UsersController,
    RoomCatalogController,
    AssetCatalogController,
    CatalogController,
    LeasesController,
  ],
  providers: [
    StaffGuard,
    RegistrationsService,
    ViewingSchedulesService,
    DepositsService,
    DepositPaymentsService,
    DepositRefundsService,
    LeaseQueriesService,
    LeasesService,
    ReceiptsService,
    HandoversService,
    CheckoutService,
    InventoryService,
    UsersService,
    RoomCatalogService,
    AssetCatalogService,
    CatalogService,
  ],
})
export class ContractsModule {}
