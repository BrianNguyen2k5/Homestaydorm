import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { createMonthlyReceipt } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "handleAction"
    | "selectedItem"
    | "setActiveModal"
    | "setFormData"
  >;
};

export default function CreateMonthlyReceiptDialog({
  model: {
    actionBusy,
    formData,
    handleAction,
    selectedItem,
    setActiveModal,
    setFormData,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Lập Phiếu Thu Thường Kỳ"
    >
      <h3 className="text-lg font-bold">
        Lập Hóa Đơn Tiền Phòng & Điện Nước Thường Kỳ
      </h3>
      <div className="grid gap-3 grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Chỉ số Điện cũ
          </label>
          <input
            type="number"
            className="w-full border p-2 text-sm bg-neutral-50"
            value={formData.dienCu}
            onChange={(e) =>
              setFormData({ ...formData, dienCu: Number(e.target.value) })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Chỉ số Điện mới
          </label>
          <input
            type="number"
            className="w-full border p-2 text-sm"
            value={formData.dienMoi}
            onChange={(e) =>
              setFormData({
                ...formData,
                dienMoi: Number(e.target.value),
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Chỉ số Nước cũ
          </label>
          <input
            type="number"
            className="w-full border p-2 text-sm bg-neutral-50"
            value={formData.nuocCu}
            onChange={(e) =>
              setFormData({ ...formData, nuocCu: Number(e.target.value) })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Chỉ số Nước mới
          </label>
          <input
            type="number"
            className="w-full border p-2 text-sm"
            value={formData.nuocMoi}
            onChange={(e) =>
              setFormData({
                ...formData,
                nuocMoi: Number(e.target.value),
              })
            }
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
          onClick={() =>
            handleAction(
              () => createMonthlyReceipt(selectedItem.maHopDong, formData),
              "Đã xuất hóa đơn và gửi thông báo công nợ thường kỳ.",
            )
          }
          disabled={actionBusy}
        >
          Xác nhận lập hóa đơn
        </button>
      </div>
    </DialogSurface>
  );
}
