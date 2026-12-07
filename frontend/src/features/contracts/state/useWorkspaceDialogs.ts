import { startTransition, useEffect, useRef, useState } from "react";
import { useLeaseDraft } from "../workflows/leases/useLeaseDraft";
import { getRoomSelection } from "../workflows/rooms/room-selection";
import type { WorkspaceRecords } from "./WorkspaceRecordsProvider";
import type { WorkflowForm, WorkspaceDialog } from "./views";

export function useWorkspaceDialogs({
  fetchData,
  setApiError,
  rawRoomsData,
}: WorkspaceRecords) {
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [formMode, setFormMode] = useState<"create" | "update">("create");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [activeModal, setActiveModal] = useState<WorkspaceDialog | null>(null);
  const [selectedItem, setSelectedItem] = useState<WorkflowForm | null>(null);
  const [formData, setFormData] = useState<WorkflowForm>({});
  const [depositSelectionSearch, setDepositSelectionSearch] = useState("");
  const [damagesList, setDamagesList] = useState<any[]>([]);
  const [receiptsList, setReceiptsList] = useState<any[]>([]);
  const skipEditRegResetRef = useRef(false);
  const [isEditingReg, setIsEditingReg] = useState(false);
  const [regSearchQuery, setRegSearchQuery] = useState("");
  const [showRegDropdown, setShowRegDropdown] = useState(false);
  const [editRegData, setEditRegData] = useState<any>({
    soDienThoai: "",
    hinhThucDatPhong: "Đặt giường",
    khuVucMongMuon: "",
    mucGia: "",
    thoiGianThue: "",
    tieuChiKhac: "",
    ngayDuKienVaoO: "",
    email: "",
    ngaySinh: "",
    soLuong: 1,
  });

  useEffect(() => {
    if (skipEditRegResetRef.current) {
      skipEditRegResetRef.current = false;
    } else {
      startTransition(() => setIsEditingReg(false));
    }
  }, [selectedItem]);

  const leaseDraft = useLeaseDraft(formData, setFormData, activeModal);
  const roomSelection = getRoomSelection(
    rawRoomsData,
    selectedItem,
    formData,
    setFormData,
  );

  const handleAction = async (
    action: () => Promise<unknown>,
    successMsg: string,
  ) => {
    setActionBusy(true);
    setApiError("");
    setActionMessage("");
    try {
      await action();
      setActionMessage(successMsg);
      setActiveModal(null);
      setSelectedItem(null);
      setFormData({});
      leaseDraft.clearContractLookup();
      setDamagesList([]);
      await fetchData();
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : "Thao tác thất bại.";
      setApiError(errMsg);
      alert(`Lỗi: ${errMsg}`);
    } finally {
      setActionBusy(false);
    }
  };

  return {
    ...leaseDraft,
    ...roomSelection,
    selectedRoom,
    setSelectedRoom,
    formMode,
    setFormMode,
    lookupLoading,
    setLookupLoading,
    actionBusy,
    setActionBusy,
    actionMessage,
    setActionMessage,
    uploading,
    setUploading,
    activeModal,
    setActiveModal,
    selectedItem,
    setSelectedItem,
    formData,
    setFormData,
    depositSelectionSearch,
    setDepositSelectionSearch,
    damagesList,
    setDamagesList,
    receiptsList,
    setReceiptsList,
    skipEditRegResetRef,
    isEditingReg,
    setIsEditingReg,
    regSearchQuery,
    setRegSearchQuery,
    showRegDropdown,
    setShowRegDropdown,
    editRegData,
    setEditRegData,
    handleAction,
  };
}
