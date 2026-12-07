import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "contractLookupBusy"
    | "contractLookupError"
    | "formData"
    | "handleLookupContractCustomer"
    | "setContractIdentity"
  >;
};

export function LeaseCustomerLookup({
  model: {
    contractLookupBusy,
    contractLookupError,
    formData,
    handleLookupContractCustomer,
    setContractIdentity,
  },
}: Props) {
  return (
    <section className="rounded border border-neutral-200 bg-neutral-50 p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
            Tra cứu khách hàng chính
          </h4>
          <p className="mt-1 text-sm text-neutral-500">
            Nhập CCCD, số điện thoại hoặc mã phiếu đăng ký để lấy đúng phiếu cọc
            đã thanh toán.
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <input
          type="text"
          className="min-w-0 flex-1 border p-3 text-base"
          value={formData.identity || ""}
          onChange={(e) => setContractIdentity(e.target.value)}
          maxLength={30}
          aria-label="CCCD, số điện thoại hoặc mã phiếu đăng ký"
          placeholder="Nhập CCCD, SĐT hoặc mã phiếu đăng ký"
        />
        <button
          className="shrink-0 border border-neutral-900 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
          onClick={handleLookupContractCustomer}
          disabled={contractLookupBusy}
        >
          {contractLookupBusy ? "Đang tra cứu..." : "Tra cứu"}
        </button>
      </div>
      {contractLookupError && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {contractLookupError}
        </p>
      )}
    </section>
  );
}
