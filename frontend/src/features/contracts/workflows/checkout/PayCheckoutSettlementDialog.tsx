import { uploadPaymentEvidence } from "../shared/upload-payment-evidence";
import type { WorkflowForm } from "../../state/views";
import { getErrorMessage } from "../../utils";
import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { formatCurrency } from "@/features/contracts/utils";
import { payCheckoutSettlement } from "@/features/contracts/api";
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
    | "setUploading"
    | "uploading"
  >;
};

export default function PayCheckoutSettlementDialog({
  model: {
    actionBusy,
    formData,
    handleAction,
    selectedItem,
    setActiveModal,
    setFormData,
    setUploading,
    uploading,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Thanh toán đối soát"
    >
      <h3 className="text-lg font-bold">Thanh Toán Quyết Toán Trả Phòng</h3>
      <div>
        <p className="text-sm">
          Phiếu trả phòng:{" "}
          <span className="font-semibold">{selectedItem?.ma_phieu_tp}</span>
        </p>
        <p className="text-sm font-semibold text-emerald-800">
          Mức chênh lệch đối soát:{" "}
          {selectedItem?.soTienChenhLech >= 0
            ? `Hoàn lại cho khách: ${formatCurrency(selectedItem?.soTienChenhLech)}`
            : `Khách cần đóng thêm: ${formatCurrency(Math.abs(selectedItem?.soTienChenhLech))}`}
        </p>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Phương thức giao dịch
          </label>
          <select
            className="w-full border p-2 text-sm"
            value={formData.method}
            onChange={(e) =>
              setFormData({ ...formData, method: e.target.value })
            }
          >
            <option value="Banking">Banking chuyển khoản</option>
            <option value="Tiền mặt">Tiền mặt tại quầy</option>
          </select>
        </div>
        {formData.method === "Banking" ? (
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Minh chứng giao dịch (Ảnh hóa đơn)
            </label>
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <input
                  type="text"
                  className="w-full border border-neutral-300 p-2 pr-10 text-sm bg-white focus:outline-none rounded-sm"
                  placeholder="Đường dẫn ảnh minh chứng..."
                  value={formData.evidence || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, evidence: e.target.value })
                  }
                />
                <span className="absolute right-3 top-2.5 text-neutral-400 pointer-events-none">
                  📎
                </span>
              </div>
              <label className="bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-bold px-3 py-2.5 rounded cursor-pointer shrink-0 transition">
                {uploading ? "Đang tải..." : "Tải ảnh lên"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    setUploading(true);
                    try {
                      const evidence = await uploadPaymentEvidence(file);
                      setFormData((previous: WorkflowForm) => ({
                        ...previous,
                        evidence: evidence,
                      }));
                      alert("Tải lên minh chứng thành công!");
                    } catch (error) {
                      alert(
                        "Không thể tải ảnh lên các bucket lưu minh chứng.\nChi tiết lỗi: " +
                          getErrorMessage(error, ""),
                      );
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Minh chứng giao dịch (Ghi chú tiền mặt)
            </label>
            <input
              type="text"
              className="w-full border p-2 text-sm bg-white rounded-sm focus:outline-none"
              placeholder="Nhập ghi chú giao dịch..."
              value={formData.evidence || ""}
              onChange={(e) =>
                setFormData({ ...formData, evidence: e.target.value })
              }
            />
          </div>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-emerald-700 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-800"
          onClick={() =>
            handleAction(
              () => payCheckoutSettlement(selectedItem.ma_phieu_tp, formData),
              "Đã xác nhận giao dịch thanh toán trả phòng.",
            )
          }
          disabled={
            actionBusy ||
            uploading ||
            (formData.method === "Banking" && !formData.evidence?.trim())
          }
        >
          Xác nhận thanh toán hoàn tất
        </button>
      </div>
    </DialogSurface>
  );
}
