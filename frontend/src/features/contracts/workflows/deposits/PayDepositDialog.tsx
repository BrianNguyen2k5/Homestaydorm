import { uploadPaymentEvidence } from "../shared/upload-payment-evidence";
import type { WorkflowForm } from "../../state/views";
import { getErrorMessage } from "../../utils";
import {
  DialogCloseButton,
  DialogSurface,
} from "@/features/contracts/components/shared/DialogSurface";
import { formatCurrency } from "@/features/contracts/utils";
import { payDeposit } from "@/features/contracts/api";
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

export default function PayDepositDialog({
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
      className="w-full max-w-lg bg-white border border-neutral-300 rounded shadow-lg overflow-hidden"
      label="Thanh toán tiền cọc"
    >
      <div className="bg-[#F9FAFB] border-b border-neutral-300 px-6 py-4 flex justify-between items-center">
        <h3 className="text-lg font-bold text-neutral-900">
          Xử Lý Thanh Toán Đặt Cọc
        </h3>
        <DialogCloseButton
          onClick={() => setActiveModal(null)}
          className="text-neutral-400 hover:text-neutral-700 text-2xl font-bold leading-none"
          glyph="×"
        />
      </div>

      <div className="p-6 space-y-4">
        {/* Mã Phiếu Cọc (MaPhieuDC) */}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
            Mã Phiếu Cọc (MaPhieuDC)
          </label>
          <input
            type="text"
            className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
            value={selectedItem?.ma_phieu_dc || ""}
            disabled
          />
        </div>

        {/* Số Tiền Đặt Cọc (SoTienCoc) */}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
            Số Tiền Đặt Cọc (SoTienCoc)
          </label>
          <input
            type="text"
            className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed font-semibold text-emerald-800 rounded-sm"
            value={selectedItem ? formatCurrency(selectedItem.so_tien_coc) : ""}
            disabled
          />
        </div>

        {/* Phương Thức Thanh Toán */}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
            Phương Thức Thanh Toán
          </label>
          <select
            className="w-full border border-neutral-300 p-2 text-sm bg-white focus:outline-none cursor-pointer rounded-sm"
            value={formData.method || "Tiền mặt"}
            onChange={(e) =>
              setFormData({ ...formData, method: e.target.value })
            }
          >
            <option value="Tiền mặt">Tiền mặt</option>
            <option value="Banking">Banking (Chuyển khoản)</option>
          </select>
        </div>

        {/* Minh Chứng Giao Dịch (Banking Bill) */}
        {formData.method === "Banking" && (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
              Minh Chứng Giao Dịch (Banking Bill)
            </label>
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <input
                  type="text"
                  className="w-full border border-neutral-300 p-2 pr-10 text-sm bg-white focus:outline-none rounded-sm"
                  placeholder="Đường dẫn ảnh hoặc mã giao dịch..."
                  value={formData.billImage || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, billImage: e.target.value })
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
                      const evidence = await uploadPaymentEvidence(file, {
                        includeLegacyDepositBucket: true,
                      });
                      setFormData((previous: WorkflowForm) => ({
                        ...previous,
                        billImage: evidence,
                      }));
                      alert("Tải lên minh chứng thành công!");
                    } catch (error) {
                      alert(
                        "Không thể tải ảnh lên các bucket lưu minh chứng.\nVui lòng kiểm tra cấu hình Supabase.\nChi tiết lỗi: " +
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
        )}
      </div>

      {/* Footer Buttons */}
      <div className="bg-[#F9FAFB] border-t border-neutral-300 px-6 py-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          className="bg-[#F3F4F6] text-black font-semibold border border-neutral-300 px-5 py-2 text-sm hover:bg-neutral-200 transition rounded-sm"
        >
          Hủy Bỏ
        </button>
        <button
          type="button"
          onClick={() => {
            if (formData.method === "Banking" && !formData.billImage) {
              alert("Vui lòng tải lên ảnh minh chứng giao dịch banking.");
              return;
            }
            void handleAction(
              () =>
                payDeposit(selectedItem.ma_phieu_dc, {
                  method: formData.method,
                  evidence: formData.billImage,
                }),
              "Giao dịch thanh toán cọc đã được lưu nhận.",
            );
          }}
          className="bg-[#10B981] text-white font-bold px-6 py-2 text-sm hover:bg-[#059669] transition rounded-sm"
          disabled={actionBusy}
        >
          Lưu / Xác Nhận
        </button>
      </div>
    </DialogSurface>
  );
}
