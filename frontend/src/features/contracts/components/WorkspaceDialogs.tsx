import { lazy, Suspense, type ComponentType } from "react";
import type { WorkspaceModel } from "../state/useWorkspaceModel";
import type { WorkspaceDialog } from "../state/views";
const CreateRegistrationDialog = lazy(
  () => import("../workflows/registrations/CreateRegistrationDialog"),
);
const CreateScheduleDialog = lazy(
  () => import("../workflows/viewing-schedules/CreateScheduleDialog"),
);
const UpdateScheduleDialog = lazy(
  () => import("../workflows/viewing-schedules/UpdateScheduleDialog"),
);
const UpdateRegistrationStatusDialog = lazy(
  () => import("../workflows/registrations/UpdateRegistrationStatusDialog"),
);
const CreateDepositDialog = lazy(
  () => import("../workflows/deposits/CreateDepositDialog"),
);
const PayDepositDialog = lazy(
  () => import("../workflows/deposits/PayDepositDialog"),
);
const CreateLeaseDialog = lazy(
  () => import("../workflows/leases/CreateLeaseDialog"),
);
const CreateInitialReceiptDialog = lazy(
  () => import("../workflows/leases/CreateInitialReceiptDialog"),
);
const InitialReceiptDecisionDialog = lazy(
  () => import("../workflows/leases/InitialReceiptDecisionDialog"),
);
const CreateMonthlyReceiptDialog = lazy(
  () => import("../workflows/leases/CreateMonthlyReceiptDialog"),
);
const ReceiptHistoryDialog = lazy(
  () => import("../workflows/leases/ReceiptHistoryDialog"),
);
const CompleteHandoverDialog = lazy(
  () => import("../workflows/leases/CompleteHandoverDialog"),
);
const UpdateHandoverDialog = lazy(
  () => import("../workflows/leases/UpdateHandoverDialog"),
);
const CreateCheckoutRequestDialog = lazy(
  () => import("../workflows/checkout/CreateCheckoutRequestDialog"),
);
const RecordCheckoutAssetsDialog = lazy(
  () => import("../workflows/checkout/RecordCheckoutAssetsDialog"),
);
const CreateCheckoutDiscrepancyDialog = lazy(
  () => import("../workflows/checkout/CreateCheckoutDiscrepancyDialog"),
);
const PayCheckoutSettlementDialog = lazy(
  () => import("../workflows/checkout/PayCheckoutSettlementDialog"),
);
const CreateCheckoutProtocolDialog = lazy(
  () => import("../workflows/checkout/CreateCheckoutProtocolDialog"),
);
const RoomMaintenanceDialog = lazy(
  () => import("../workflows/rooms/RoomMaintenanceDialog"),
);
const CreateRefundReportDialog = lazy(
  () => import("../workflows/deposits/CreateRefundReportDialog"),
);
const RecordDetailsDialog = lazy(
  () => import("../workflows/shared/RecordDetailsDialog"),
);

const dialogs: Record<
  WorkspaceDialog,
  ComponentType<{ model: WorkspaceModel }>
> = {
  createRegistration: CreateRegistrationDialog,
  createSchedule: CreateScheduleDialog,
  updateScheduleStatus: UpdateScheduleDialog,
  updateRegistrationStatus: UpdateRegistrationStatusDialog,
  createDeposit: CreateDepositDialog,
  payDeposit: PayDepositDialog,
  createContract: CreateLeaseDialog,
  createInitialReceipt: CreateInitialReceiptDialog,
  initialReceiptDecision: InitialReceiptDecisionDialog,
  createMonthlyReceipt: CreateMonthlyReceiptDialog,
  receipts: ReceiptHistoryDialog,
  completeHandover: CompleteHandoverDialog,
  updateHandover: UpdateHandoverDialog,
  createCheckoutRequest: CreateCheckoutRequestDialog,
  recordCheckoutAssets: RecordCheckoutAssetsDialog,
  createCheckoutDiscrepancy: CreateCheckoutDiscrepancyDialog,
  payCheckoutSettlement: PayCheckoutSettlementDialog,
  createCheckoutProtocol: CreateCheckoutProtocolDialog,
  updateRoomMaintenance: RoomMaintenanceDialog,
  createRefundReport: CreateRefundReportDialog,
  viewDetails: RecordDetailsDialog,
};

export function WorkspaceDialogs({ model }: { model: WorkspaceModel }) {
  if (
    !model.activeModal ||
    (model.activeModal === "viewDetails" && !model.selectedItem)
  )
    return null;
  const Dialog = dialogs[model.activeModal];
  return (
    <Suspense
      fallback={
        <p role="status" className="p-4 text-sm text-neutral-600">
          Đang tải biểu mẫu...
        </p>
      }
    >
      <Dialog model={model} />
    </Suspense>
  );
}
