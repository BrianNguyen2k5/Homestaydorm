import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "contractLookup" | "currentContractLookupDeposit" | "tenantMembers"
  >;
};

export function LeaseSummary({
  model: { contractLookup, currentContractLookupDeposit, tenantMembers },
}: Props) {
  return (
    <section className="rounded border border-neutral-200 bg-neutral-50 p-5 space-y-4">
      <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
        Tóm tắt hợp đồng
      </h4>
      <div className="grid gap-3 text-sm">
        <div className="grid gap-1">
          <span className="text-xs font-bold uppercase text-neutral-500">
            Khách hàng chính
          </span>
          <span className="font-semibold">
            {contractLookup?.customer?.hoTen || "Chưa tra cứu"}
          </span>
        </div>
        <div className="grid gap-1">
          <span className="text-xs font-bold uppercase text-neutral-500">
            Phiếu cọc
          </span>
          <span className="font-semibold">
            {currentContractLookupDeposit
              ? `${currentContractLookupDeposit.maPhieuDc} (${currentContractLookupDeposit.phongGiuong || "Chưa gán phòng/giường"})`
              : "Chưa có phiếu cọc hợp lệ"}
          </span>
        </div>
        <div className="grid gap-1">
          <span className="text-xs font-bold uppercase text-neutral-500">
            Trạng thái dự kiến
          </span>
          <span className="font-semibold text-amber-700">
            Chờ thanh toán kỳ đầu
          </span>
        </div>
        <div className="grid gap-1">
          <span className="text-xs font-bold uppercase text-neutral-500">
            Thành viên đi kèm
          </span>
          <span className="font-semibold">
            {tenantMembers.length
              ? tenantMembers
                  .map(
                    (member) =>
                      member.fullName ||
                      member.cccd ||
                      member.phone ||
                      "Chưa điền",
                  )
                  .join(", ")
              : "Không có"}
          </span>
        </div>
      </div>
      <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        Hợp đồng chỉ được tạo khi khách đã có phiếu cọc trạng thái{" "}
        <span className="font-semibold">Đã đặt cọc</span>.
      </div>
    </section>
  );
}
