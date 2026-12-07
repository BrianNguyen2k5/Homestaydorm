import { getErrorMessage } from "../../utils";
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { addMonths } from "date-fns";
import {
  formatDateValue,
  parseDateValue,
} from "../../components/shared/date-values";
import { lookupCustomer } from "../../api";
import type { WorkflowForm, WorkspaceDialog } from "../../state/views";

export function useLeaseDraft(
  formData: WorkflowForm,
  setFormData: Dispatch<SetStateAction<WorkflowForm>>,
  activeModal: WorkspaceDialog | null,
) {
  const [contractLookup, setContractLookup] = useState<any>(null);
  const [contractLookupBusy, setContractLookupBusy] = useState<boolean>(false);
  const [contractLookupError, setContractLookupError] = useState<string>("");
  const lookupRequest = useRef(0);

  function clearContractLookup() {
    lookupRequest.current++;
    setContractLookup(null);
    setContractLookupBusy(false);
    setContractLookupError("");
  }

  function setContractIdentity(identity: string) {
    clearContractLookup();
    setFormData((draft) => ({
      ...draft,
      identity,
      rent: undefined,
      endDate: undefined,
    }));
  }

  const resetCreateContractForm = () => {
    setFormData({
      tenantCount: 1,
      members: [],
    });
    clearContractLookup();
  };

  const lookupApprovedDeposit = (deposits: any[] = []) => {
    // The lookup API already orders deposits in the same order as contract creation.
    return (
      deposits.find((deposit) => deposit.trangThai === "Đã đặt cọc") ?? null
    );
  };

  const handleLookupContractCustomer = async () => {
    const input = String(formData.identity || "").trim();
    const identity = /^pdk[_-]?[a-z0-9]+$/i.test(input)
      ? input.toUpperCase()
      : input.replace(/[ .()-]/g, "");
    if (!/^(?:\d{10}|\d{12}|PDK[_-]?[A-Z0-9]+)$/.test(identity)) {
      setContractLookupError(
        "Nhập số điện thoại 10 chữ số, CCCD 12 chữ số hoặc mã phiếu đăng ký.",
      );
      return;
    }

    clearContractLookup();
    const request = lookupRequest.current;
    setContractLookupBusy(true);
    try {
      const result = await lookupCustomer(identity);
      if (request !== lookupRequest.current) return;
      setContractLookup(result);
      const approvedDep = lookupApprovedDeposit(result.deposits || []);
      setFormData((draft) => ({
        ...draft,
        identity,
        rent: approvedDep?.tienThue ? Number(approvedDep.tienThue) : undefined,
      }));
    } catch (e) {
      if (request !== lookupRequest.current) return;
      setContractLookup(null);
      setContractLookupError(
        getErrorMessage(e, "Tra cứu khách hàng thất bại."),
      );
    } finally {
      if (request === lookupRequest.current) setContractLookupBusy(false);
    }
  };

  const currentContractLookupDeposit = contractLookup
    ? lookupApprovedDeposit(contractLookup.deposits || [])
    : null;

  useEffect(() => {
    if (
      activeModal === "createContract" &&
      formData.startDate &&
      contractLookup
    ) {
      const approvedDep = currentContractLookupDeposit;

      if (approvedDep && approvedDep.maPhieuDk) {
        const reg = (contractLookup.registrations || []).find(
          (r: any) => r.maPhieuDk === approvedDep.maPhieuDk,
        );
        if (reg) {
          const months = Number(reg.thoiGianThue || reg.thoi_gian_thue || 0);
          const start = parseDateValue(formData.startDate);
          if (months > 0 && start) {
            const endDate = formatDateValue(addMonths(start, months));
            setFormData((draft) =>
              draft.endDate === endDate ? draft : { ...draft, endDate },
            );
          }
        }
      }
    }
  }, [
    formData.startDate,
    activeModal,
    contractLookup,
    currentContractLookupDeposit,
    setFormData,
  ]);

  const tenantMembers = Array.isArray(formData.members) ? formData.members : [];
  const updateTenantMember = (index: number, key: string, value: string) => {
    const nextMembers = [...tenantMembers];
    nextMembers[index] = {
      ...(nextMembers[index] || {}),
      [key]: value,
    };
    setFormData({ ...formData, members: nextMembers });
  };

  const addTenantMember = () => {
    const nextMembers = [
      ...tenantMembers,
      { fullName: "", cccd: "", phone: "", email: "", gender: "", dob: "" },
    ];
    setFormData({
      ...formData,
      tenantCount: nextMembers.length + 1,
      members: nextMembers,
    });
  };

  const removeTenantMember = (index: number) => {
    const nextMembers = tenantMembers.filter((_, i: number) => i !== index);
    setFormData({
      ...formData,
      tenantCount: nextMembers.length + 1,
      members: nextMembers,
    });
  };

  return {
    contractLookup,
    contractLookupBusy,
    contractLookupError,
    setContractIdentity,
    clearContractLookup,
    resetCreateContractForm,
    handleLookupContractCustomer,
    currentContractLookupDeposit,
    tenantMembers,
    updateTenantMember,
    addTenantMember,
    removeTenantMember,
  };
}
