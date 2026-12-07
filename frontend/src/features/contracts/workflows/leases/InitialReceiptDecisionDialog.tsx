import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { confirmReceipt } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "fetchData"
    | "formData"
    | "handleAction"
    | "selectedItem"
    | "setActionMessage"
    | "setActiveModal"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function InitialReceiptDecisionDialog({
  model: {
    actionBusy,
    fetchData,
    formData,
    handleAction,
    selectedItem,
    setActionMessage,
    setActiveModal,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-lg rounded border border-neutral-300 bg-white p-6 shadow-lg"
      label="Xử lý phiếu thu kỳ đầu"
    >
      <div className="border-b border-neutral-200 pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
          Phiếu thu đã được lưu
        </p>
        <h3 className="mt-1 text-2xl font-bold">Xử Lý Thanh Toán Kỳ Đầu</h3>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <p>
          Hợp đồng:{" "}
          <span className="font-semibold">{selectedItem?.maHopDong}</span>
        </p>
        <p>
          Tổng tiền:{" "}
          <span className="font-semibold text-emerald-800">
            {formatCurrency(formData.total)}
          </span>
        </p>
        <p>
          Phương thức:{" "}
          <span className="font-semibold">
            {formData.paymentMethod || "Tiền mặt"}
          </span>
        </p>
        <p className="text-neutral-500">
          Nếu khách đã đóng tiền tại chỗ, xác nhận thanh toán để chuyển hợp đồng
          sang trạng thái Chờ bàn giao. Nếu chưa đóng, lưu để xử lý sau trong
          lịch sử phiếu thu.
        </p>
      </div>

      <div className="mt-5 grid gap-3 border-t border-neutral-200 pt-4 sm:grid-cols-2">
        <button
          className="border border-neutral-300 px-4 py-3 text-sm font-semibold hover:bg-neutral-50"
          onClick={async () => {
            setActiveModal(null);
            setSelectedItem(null);
            setFormData({});
            setActionMessage(
              "Đã lưu phiếu thu kỳ đầu ở trạng thái Chưa thanh toán.",
            );
            await fetchData();
          }}
          disabled={actionBusy}
        >
          Lưu để xử lý sau
        </button>
        <button
          className="bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
          onClick={() =>
            handleAction(
              () =>
                confirmReceipt(selectedItem.maHopDong, 1, {
                  paymentMethod: formData.paymentMethod || "Tiền mặt",
                }),
              "Đã xác nhận thanh toán phiếu thu kỳ đầu.",
            )
          }
          disabled={actionBusy}
        >
          Xác nhận thanh toán
        </button>
      </div>
    </DialogSurface>
  );
}
