import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "contractLookup" | "currentContractLookupDeposit"
  >;
};

export function LeaseCustomerFields({
  model: { contractLookup, currentContractLookupDeposit },
}: Props) {
  return (
    <section className="rounded border border-neutral-200 bg-white p-5 space-y-4">
      <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
        Thông tin khách hàng chính
      </h4>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Họ tên
          </label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={contractLookup?.customer?.hoTen || ""}
            readOnly
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">CCCD</label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={contractLookup?.customer?.cccd || ""}
            readOnly
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Số điện thoại
          </label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={contractLookup?.customer?.soDienThoai || ""}
            readOnly
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Email
          </label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={contractLookup?.customer?.email || ""}
            readOnly
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Giới tính
          </label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={
              contractLookup?.customer?.gioiTinh ||
              contractLookup?.customer?.gioi_tinh ||
              ""
            }
            readOnly
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Ngày sinh
          </label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={
              contractLookup?.customer?.ngaySinh ||
              contractLookup?.customer?.ngay_sinh ||
              ""
            }
            readOnly
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase mb-1">
            Phiếu cọc đủ điều kiện
          </label>
          <input
            className="w-full border p-3 text-sm bg-neutral-50"
            value={
              currentContractLookupDeposit
                ? `${currentContractLookupDeposit.maPhieuDc} - ${currentContractLookupDeposit.phongGiuong || "Chưa gán phòng/giường"}`
                : ""
            }
            readOnly
          />
        </div>
      </div>
      {contractLookup && !currentContractLookupDeposit && (
        <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Khách hàng này chưa có phiếu cọc ở trạng thái{" "}
          <span className="font-semibold">Đã đặt cọc</span>.
        </div>
      )}
    </section>
  );
}
