import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { createCheckoutDiscrepancy } from "@/features/contracts/api";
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

export default function CreateCheckoutDiscrepancyDialog({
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
      label="Lập bảng đối soát"
    >
      <h3 className="text-lg font-bold">
        {selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát"
          ? "Cập Nhật Bảng Đối Soát Trả Phòng"
          : "Lập Bảng Đối Soát Trả Phòng"}
      </h3>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Tỷ lệ hoàn trả tiền đặt cọc
          </label>
          <select
            className="w-full border p-2 text-sm"
            value={formData.refundRate}
            onChange={(e) =>
              setFormData({ ...formData, refundRate: e.target.value })
            }
          >
            <option value="">Chọn tỷ lệ hoàn cọc</option>
            <option value="100">Hoàn cọc 100% (Hết hạn HĐ đúng cam kết)</option>
            <option value="70">Hoàn cọc 70% (Lưu trú trên 6 tháng)</option>
            <option value="50">Hoàn cọc 50% (Lưu trú dưới 6 tháng)</option>
            {["80", "0"].includes(formData.refundRate) && (
              <option value={formData.refundRate}>
                Tỷ lệ đã ghi nhận ({formData.refundRate}%)
              </option>
            )}
          </select>
          {!formData.refundRate && (
            <p className="mt-1 text-xs text-neutral-600">
              Kiểm tra ngày lưu trú và chọn tỷ lệ áp dụng. Đề bài chưa quy định
              mức hoàn khi lưu trú đúng 6 tháng.
            </p>
          )}
        </div>
        <div className="grid gap-2 grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Khấu trừ tiền phòng nợ
            </label>
            <input
              type="number"
              className="w-full border p-2 text-sm"
              value={formData.rentDebt}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  rentDebt: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Khấu trừ nợ tiền Điện
            </label>
            <input
              type="number"
              className="w-full border p-2 text-sm"
              value={formData.electricityDebt}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  electricityDebt: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Khấu trừ nợ tiền Nước
            </label>
            <input
              type="number"
              className="w-full border p-2 text-sm"
              value={formData.waterDebt}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  waterDebt: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Các khoản nợ dịch vụ khác
            </label>
            <input
              type="number"
              className="w-full border p-2 text-sm"
              value={formData.otherDebt}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  otherDebt: Number(e.target.value),
                })
              }
            />
          </div>
        </div>

        {/* Penalty and Damages Section */}
        <div className="border-t pt-3 mt-3 space-y-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600">
              Phạt vi phạm hợp đồng (nếu có)
            </label>
            <input
              type="number"
              className="w-full border p-2 text-sm"
              value={formData.penaltyDebt || 0}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  penaltyDebt: Number(e.target.value),
                })
              }
            />
          </div>

          {formData.damages && formData.damages.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-neutral-600">
                Khấu trừ tiền đền bù tài sản (chỉnh sửa tùy mức độ hư hỏng)
              </label>
              <div className="max-h-[140px] overflow-y-auto space-y-2 border p-2 bg-neutral-50 rounded">
                {formData.damages.map((d: any, idx: number) => {
                  const name = d.ten_tai_san || `Tài sản #${d.stt_tai_san}`;
                  return (
                    <div
                      key={idx}
                      className="flex gap-2 items-center justify-between text-xs border-b pb-1 last:border-0 last:pb-0"
                    >
                      <span
                        className="flex-1 text-neutral-700 truncate"
                        title={`${name}: ${d.noi_dung_hu_hong}`}
                      >
                        {name} ({d.noi_dung_hu_hong})
                      </span>
                      <input
                        type="number"
                        className="border p-1 w-24 text-right"
                        value={d.so_tien_khau_tru || d.so_tien_khau_trung || 0}
                        onChange={(e) => {
                          const updatedDamages = [...formData.damages];
                          updatedDamages[idx].so_tien_khau_tru = Number(
                            e.target.value,
                          );
                          updatedDamages[idx].so_tien_khau_trung = Number(
                            e.target.value,
                          );
                          setFormData({
                            ...formData,
                            damages: updatedDamages,
                          });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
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
                createCheckoutDiscrepancy(selectedItem.ma_phieu_tp, formData),
              selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát"
                ? "Đã cập nhật bảng đối soát quyết toán."
                : "Đã tạo bảng đối soát quyết toán.",
            )
          }
          disabled={actionBusy || !formData.refundRate}
        >
          {selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát"
            ? "Cập nhật đối soát"
            : "Xác nhận lập đối soát"}
        </button>
      </div>
    </DialogSurface>
  );
}
