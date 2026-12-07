import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { createRefundReport } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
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

export default function CreateRefundReportDialog({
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
      label="Lập báo cáo hoàn cọc"
    >
      <h3 className="text-lg font-bold text-red-700">
        Lập Báo Cáo Hủy Lập Hợp Đồng
      </h3>
      <div>
        <p className="text-sm">
          Phiếu cọc:{" "}
          <span className="font-semibold">{selectedItem?.ma_phieu_dc}</span>
        </p>
        <p className="text-sm">
          Tiền cọc gốc:{" "}
          <span className="font-semibold">
            {formatCurrency(selectedItem?.so_tien_coc)}
          </span>
        </p>
        <p className="text-sm">
          Số tiền hoàn lại (80%):{" "}
          <span className="font-semibold text-red-600">
            {formatCurrency((selectedItem?.so_tien_coc || 0) * 0.8)}
          </span>
        </p>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Phương thức hoàn tiền
          </label>
          <select
            className="w-full border p-2 text-sm"
            value={formData.phuongThucThanhToan}
            onChange={(e) =>
              setFormData({
                ...formData,
                phuongThucThanhToan: e.target.value,
              })
            }
          >
            <option value="Banking">Chuyển khoản Banking</option>
            <option value="Tiền mặt">Trả tiền mặt trực tiếp</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Lý do hủy hợp đồng
          </label>
          <textarea
            className="w-full border p-2 text-sm h-20 resize-none"
            value={formData.lyDoHuy || ""}
            onChange={(e) =>
              setFormData({ ...formData, lyDoHuy: e.target.value })
            }
            placeholder="Nhập lý do chi tiết..."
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
          className="bg-red-700 text-white px-4 py-2 text-sm font-semibold hover:bg-red-800"
          onClick={() =>
            handleAction(
              () => createRefundReport(selectedItem.ma_phieu_dc, formData),
              "Đã lập báo cáo hủy và hoàn 80% cọc thành công.",
            )
          }
          disabled={actionBusy}
        >
          Xác nhận hoàn cọc 80%
        </button>
      </div>
    </DialogSurface>
  );
}
