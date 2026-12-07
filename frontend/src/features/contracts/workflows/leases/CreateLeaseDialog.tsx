import { LeaseCustomerLookup } from "./LeaseCustomerLookup";
import { LeaseCustomerFields } from "./LeaseCustomerFields";
import { LeaseTermsFields } from "./LeaseTermsFields";
import { LeaseTenantFields } from "./LeaseTenantFields";
import { LeaseSummary } from "./LeaseSummary";
import {
  DialogSurface,
  DialogCloseButton,
} from "@/features/contracts/components/shared/DialogSurface";

import { createContract } from "@/features/contracts/api";
import { toInputDateString } from "@/features/contracts/components/shared/date-values";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "addTenantMember"
    | "contractLookup"
    | "contractLookupBusy"
    | "contractLookupError"
    | "currentContractLookupDeposit"
    | "formData"
    | "handleAction"
    | "handleLookupContractCustomer"
    | "removeTenantMember"
    | "setActiveModal"
    | "setContractIdentity"
    | "setFormData"
    | "tenantMembers"
    | "updateTenantMember"
  >;
};

export default function CreateLeaseDialog({ model }: Props) {
  const {
    actionBusy,
    contractLookup,
    currentContractLookupDeposit,
    formData,
    handleAction,
    setActiveModal,
    tenantMembers,
  } = model;
  return (
    <DialogSurface
      className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white border border-neutral-300 rounded shadow-lg p-8 space-y-6"
      label="Lập Hợp Đồng Thuê"
    >
      <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <h3 className="text-2xl font-bold">Lập Hợp Đồng Thuê Homestay</h3>
          <p className="mt-2 text-base text-neutral-600">
            Tra cứu khách theo CCCD trước, sau đó hệ thống sẽ dùng phiếu đặt cọc
            đã thành công gần nhất để tạo hợp đồng.
          </p>
        </div>
        <DialogCloseButton
          onClick={() => setActiveModal(null)}
          className="text-neutral-400 hover:text-neutral-700 font-bold text-3xl leading-none"
          glyph="×"
        />
      </div>

      <div className="space-y-6">
        <LeaseCustomerLookup model={model} />

        <LeaseCustomerFields model={model} />

        <LeaseTermsFields model={model} />

        {(formData.tenantCount !== undefined
          ? formData.tenantCount
          : Math.max(1, tenantMembers.length + 1)) >= 2 && (
          <LeaseTenantFields model={model} />
        )}

        <LeaseSummary model={model} />
      </div>

      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800 disabled:opacity-60"
          onClick={() => {
            if (!formData.startDate) {
              alert("Lỗi: Vui lòng chọn ngày bắt đầu dọn vào ở.");
              return;
            }
            const todayStr = toInputDateString(new Date());
            if (formData.startDate <= todayStr) {
              alert("Lỗi: Ngày bắt đầu dọn vào ở phải lớn hơn ngày hiện tại.");
              return;
            }
            if (!formData.endDate) {
              alert("Lỗi: Vui lòng chọn ngày kết thúc hợp đồng.");
              return;
            }
            if (formData.endDate <= formData.startDate) {
              alert("Lỗi: Ngày kết thúc hợp đồng phải sau ngày bắt đầu thuê.");
              return;
            }

            const tenantCount = Number(formData.tenantCount || 1);
            const expectedMembersCount = tenantCount - 1;
            if (tenantCount > 1) {
              if (tenantMembers.length !== expectedMembersCount) {
                alert(
                  `Lỗi: Số người ở là ${tenantCount}, bạn bắt buộc phải điền thông tin của đúng ${expectedMembersCount} thành viên ở cùng.`,
                );
                return;
              }
            } else {
              if (tenantMembers.length > 0) {
                alert(
                  "Lỗi: Số người ở là 1, không được thêm thành viên ở cùng.",
                );
                return;
              }
            }

            for (let i = 0; i < tenantMembers.length; i++) {
              const member = tenantMembers[i];
              if (!member.fullName || !member.fullName.trim()) {
                alert(
                  `Lỗi: Họ tên thành viên thứ ${i + 1} không được để trống.`,
                );
                return;
              }
              const cleanCccd = String(member.cccd || "").replace(/\D/g, "");
              if (cleanCccd.length !== 12) {
                alert(
                  `Lỗi: Số CCCD thành viên thứ ${i + 1} phải có đúng 12 chữ số.`,
                );
                return;
              }
              if (!member.phone || !member.phone.trim()) {
                alert(
                  `Lỗi: Số điện thoại thành viên thứ ${i + 1} không được để trống.`,
                );
                return;
              }
              if (!member.gender) {
                alert(
                  `Lỗi: Giới tính thành viên thứ ${i + 1} không được để trống.`,
                );
                return;
              }
              if (!member.dob) {
                alert(
                  `Lỗi: Ngày sinh thành viên thứ ${i + 1} không được để trống.`,
                );
                return;
              }
            }

            void handleAction(
              () =>
                createContract({
                  ...formData,
                  members: tenantMembers,
                  tenantCount,
                }),
              "Đã lập hợp đồng chính thức ở trạng thái Chờ thanh toán kỳ đầu.",
            );
          }}
          disabled={
            actionBusy ||
            model.contractLookupBusy ||
            !contractLookup ||
            !currentContractLookupDeposit
          }
        >
          Xác nhận lập hợp đồng
        </button>
      </div>
    </DialogSurface>
  );
}
