import { lazy, Suspense, type ComponentType } from "react";
import type { WorkspaceModel } from "../state/useWorkspaceModel";
import type { WorkspaceView } from "../state/views";
const RegistrationsPanel = lazy(
  () => import("../workflows/registrations/RegistrationsPanel"),
);
const ViewingSchedulesPanel = lazy(
  () => import("../workflows/viewing-schedules/ViewingSchedulesPanel"),
);
const DepositsPanel = lazy(() => import("../workflows/deposits/DepositsPanel"));
const LeaseContractsPanel = lazy(
  () => import("../workflows/leases/LeaseContractsPanel"),
);
const CheckoutRequestsPanel = lazy(
  () => import("../workflows/checkout/CheckoutRequestsPanel"),
);
const DepositReviewPanel = lazy(
  () => import("../workflows/deposits/DepositReviewPanel"),
);
const ReceiptsPanel = lazy(() => import("../workflows/leases/ReceiptsPanel"));
const CheckoutSettlementsPanel = lazy(
  () => import("../workflows/checkout/CheckoutSettlementsPanel"),
);
const RefundReportsPanel = lazy(
  () => import("../workflows/deposits/RefundReportsPanel"),
);
const BankingReviewPanel = lazy(
  () => import("../workflows/deposits/BankingReviewPanel"),
);
const HandoversPanel = lazy(() => import("../workflows/leases/HandoversPanel"));
const CheckoutInspectionsPanel = lazy(
  () => import("../workflows/checkout/CheckoutInspectionsPanel"),
);
const CheckoutProtocolsPanel = lazy(
  () => import("../workflows/checkout/CheckoutProtocolsPanel"),
);
const RoomStatusPanel = lazy(
  () => import("../workflows/rooms/RoomStatusPanel"),
);
const UsersPanel = lazy(
  () => import("../workflows/administration/users/UsersPanel"),
);
const RoomsPanel = lazy(
  () => import("../workflows/administration/rooms/RoomsPanel"),
);
const BedsPanel = lazy(
  () => import("../workflows/administration/rooms/BedsPanel"),
);
const AssetsPanel = lazy(
  () => import("../workflows/administration/assets/AssetsPanel"),
);
const ServicesPanel = lazy(
  () => import("../workflows/administration/services/ServicesPanel"),
);
const RulesPanel = lazy(
  () => import("../workflows/administration/rules/RulesPanel"),
);
const RentalConditionsPanel = lazy(
  () => import("../workflows/administration/rules/RentalConditionsPanel"),
);
const RoomDetailsPanel = lazy(
  () => import("../workflows/administration/rooms/RoomDetailsPanel"),
);
const UserForm = lazy(
  () => import("../workflows/administration/users/UserForm"),
);
const RoomForm = lazy(
  () => import("../workflows/administration/rooms/RoomForm"),
);
const BedForm = lazy(() => import("../workflows/administration/rooms/BedForm"));
const RoomAssetForm = lazy(
  () => import("../workflows/administration/assets/RoomAssetForm"),
);
const CatalogAssetForm = lazy(
  () => import("../workflows/administration/assets/CatalogAssetForm"),
);
const ServiceForm = lazy(
  () => import("../workflows/administration/services/ServiceForm"),
);
const RuleForm = lazy(
  () => import("../workflows/administration/rules/RuleForm"),
);

const panels: Record<
  WorkspaceView,
  ComponentType<{ model: WorkspaceModel }>
> = {
  pdk: RegistrationsPanel,
  lxp: ViewingSchedulesPanel,
  pdc: DepositsPanel,
  hd: LeaseContractsPanel,
  ptp: CheckoutRequestsPanel,
  duyet_coc: DepositReviewPanel,
  hd_pt: ReceiptsPanel,
  doi_soat: CheckoutSettlementsPanel,
  huy_hop_dong: RefundReportsPanel,
  banking: BankingReviewPanel,
  bbg: HandoversPanel,
  tp: CheckoutInspectionsPanel,
  bb_tra_phong: CheckoutProtocolsPanel,
  phong: RoomStatusPanel,
  admin_users: UsersPanel,
  admin_rooms: RoomsPanel,
  admin_beds: BedsPanel,
  admin_assets: AssetsPanel,
  admin_services: ServicesPanel,
  admin_rules: RulesPanel,
  admin_rental_conditions: RentalConditionsPanel,
  admin_room_details: RoomDetailsPanel,
  admin_user_form: UserForm,
  admin_room_form: RoomForm,
  admin_bed_form: BedForm,
  admin_asset_form: RoomAssetForm,
  admin_catalog_asset_form: CatalogAssetForm,
  admin_service_form: ServiceForm,
  admin_rule_form: RuleForm,
  admin_rental_condition_form: RuleForm,
};

export function WorkspacePanels({ model }: { model: WorkspaceModel }) {
  const Panel = panels[model.activeTab];
  return (
    <Suspense
      fallback={
        <p role="status" className="p-4 text-sm text-neutral-600">
          Đang tải màn nghiệp vụ...
        </p>
      }
    >
      <Panel model={model} />
    </Suspense>
  );
}
