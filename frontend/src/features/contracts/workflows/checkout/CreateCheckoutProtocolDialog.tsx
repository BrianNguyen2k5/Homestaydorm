import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { closeCheckoutRequest } from "@/features/contracts/api";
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

export default function CreateCheckoutProtocolDialog({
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
      label="Lập biên bản trả phòng"
    >
      <h3 className="text-lg font-bold">Lập Biên Bản Trả Phòng</h3>
      <div>
        <p className="text-sm">
          Phiếu trả phòng:{" "}
          <span className="font-semibold">{selectedItem?.ma_phieu_tp}</span>
        </p>
        <p className="text-sm">
          Hợp đồng liên quan:{" "}
          <span className="font-semibold">{selectedItem?.ma_hop_dong}</span>
        </p>
        <p className="text-sm">
          Khách hàng:{" "}
          <span className="font-semibold">{selectedItem?.hoTen}</span>
        </p>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Số lượng chìa khóa thu hồi
          </label>
          <input
            type="number"
            min={0}
            className="w-full border p-2 text-sm bg-white rounded focus:outline-none"
            value={formData.soChiaKhoaThuHoi}
            onChange={(e) =>
              setFormData({
                ...formData,
                soChiaKhoaThuHoi: parseInt(e.target.value) || 0,
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Số lượng thẻ từ/thẻ ra vào thu hồi
          </label>
          <input
            type="number"
            min={0}
            className="w-full border p-2 text-sm bg-white rounded focus:outline-none"
            value={formData.soTheThuHoi}
            onChange={(e) =>
              setFormData({
                ...formData,
                soTheThuHoi: parseInt(e.target.value) || 0,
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
              () =>
                closeCheckoutRequest(selectedItem.ma_phieu_tp, {
                  soChiaKhoaThuHoi: formData.soChiaKhoaThuHoi,
                  soTheThuHoi: formData.soTheThuHoi,
                }),
              "Lập biên bản trả phòng thành công. Trạng thái phiếu trả phòng, hợp đồng, cọc và phòng/giường đã được cập nhật.",
            )
          }
          disabled={actionBusy}
        >
          Xác nhận lập biên bản
        </button>
      </div>
    </DialogSurface>
  );
}
