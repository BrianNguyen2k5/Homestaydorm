import type { WorkspaceSection } from "../routes";

export type WorkspaceInlineView =
  | "admin_room_details"
  | "admin_user_form"
  | "admin_room_form"
  | "admin_bed_form"
  | "admin_asset_form"
  | "admin_catalog_asset_form"
  | "admin_service_form"
  | "admin_rule_form"
  | "admin_rental_condition_form";

export type WorkspaceView = WorkspaceSection | WorkspaceInlineView;

export type WorkspaceDialog =
  | "createRegistration"
  | "createSchedule"
  | "updateScheduleStatus"
  | "updateRegistrationStatus"
  | "createDeposit"
  | "payDeposit"
  | "createContract"
  | "createInitialReceipt"
  | "initialReceiptDecision"
  | "createMonthlyReceipt"
  | "receipts"
  | "completeHandover"
  | "updateHandover"
  | "createCheckoutRequest"
  | "recordCheckoutAssets"
  | "createCheckoutDiscrepancy"
  | "payCheckoutSettlement"
  | "createCheckoutProtocol"
  | "updateRoomMaintenance"
  | "createRefundReport"
  | "viewDetails";

export type WorkflowForm = Record<string, any>;
