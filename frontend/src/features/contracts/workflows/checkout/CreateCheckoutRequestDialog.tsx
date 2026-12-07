import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { createCheckoutRequest } from "@/features/contracts/api";
import { format } from "date-fns";
import { toInputDateString } from "@/features/contracts/components/shared/date-values";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "contracts"
    | "formData"
    | "handleAction"
    | "setActiveModal"
    | "setFormData"
  >;
};

export default function CreateCheckoutRequestDialog({
  model: {
    actionBusy,
    contracts,
    formData,
    handleAction,
    setActiveModal,
    setFormData,
  },
}: Props) {
  return (
    <DialogSurface
      className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Lập Yêu Cầu Trả Phòng"
    >
      <h3 className="text-lg font-bold">Khởi Tạo Yêu Cầu Trả Phòng</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            CCCD khách hàng báo trả
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm"
            value={formData.cccd || ""}
            onChange={(e) => setFormData({ ...formData, cccd: e.target.value })}
          />
        </div>
        {/* Lookup Customer by CCCD */}
        {formData.cccd &&
          formData.cccd.trim().length >= 9 &&
          (() => {
            const matched = contracts.find(
              (c) =>
                (c.cccd === formData.cccd.trim() ||
                  c.CCCD === formData.cccd.trim()) &&
                c.trangThai === "Đang hoạt động",
            );
            if (matched) {
              return (
                <div className="bg-emerald-50 border border-emerald-200 rounded p-3 text-xs space-y-1 my-2">
                  <div className="flex items-center text-emerald-800 font-bold gap-1 mb-1">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Khách hàng: {matched.khachHang || matched.hoTen}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-600">
                      Số điện thoại:
                    </span>{" "}
                    {matched.phone || matched.soDienThoai}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-600">
                      Hợp đồng:
                    </span>{" "}
                    {matched.maHopDong || matched.ma_hop_dong}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-600">
                      Phòng/Giường:
                    </span>{" "}
                    {matched.phongGiuong || "Chưa gán"}
                  </div>
                </div>
              );
            } else {
              return (
                <div className="bg-red-50 border border-red-200 rounded p-3 text-xs space-y-1 my-2">
                  <div className="flex items-center text-red-800 font-bold gap-1 mb-1">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Không tìm thấy hợp đồng đang hoạt động cho CCCD này!
                  </div>
                </div>
              );
            }
          })()}
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Ngày trả dự kiến
          </label>
          <input
            type="date"
            className="w-full border p-2 text-sm"
            value={formData.ngayDkTra || ""}
            onChange={(e) =>
              setFormData({ ...formData, ngayDkTra: e.target.value })
            }
          />
          {formData.ngayDkTra &&
            formData.ngayDkTra <= toInputDateString(new Date()) && (
              <p className="text-red-500 text-xs mt-1 font-semibold">
                ⚠️ Ngày trả phòng dự kiến phải lớn hơn ngày hiện tại!
              </p>
            )}
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Lý do trả phòng
          </label>
          <textarea
            className="w-full border p-2 text-sm h-16"
            value={formData.lyDo || ""}
            onChange={(e) => setFormData({ ...formData, lyDo: e.target.value })}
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
          onClick={() => {
            const matchedContract = contracts.find(
              (c) =>
                (c.cccd === formData.cccd.trim() ||
                  c.CCCD === formData.cccd.trim()) &&
                c.trangThai === "Đang hoạt động",
            );
            if (matchedContract && matchedContract.ngayBD) {
              if (formData.ngayDkTra <= matchedContract.ngayBD) {
                alert(
                  `Lỗi: Ngày trả phòng dự kiến phải sau ngày bắt đầu dọn vào ở của hợp đồng (${format(new Date(matchedContract.ngayBD), "dd/MM/yyyy")}).`,
                );
                return;
              }
            }

            handleAction(
              () => createCheckoutRequest(formData),
              "Đã tạo phiếu yêu cầu trả phòng.",
            );
          }}
          disabled={
            actionBusy ||
            !formData.cccd ||
            !formData.ngayDkTra ||
            formData.ngayDkTra <= toInputDateString(new Date()) ||
            !contracts.some(
              (c) =>
                (c.cccd === formData.cccd.trim() ||
                  c.CCCD === formData.cccd.trim()) &&
                c.trangThai === "Đang hoạt động",
            )
          }
        >
          Gửi yêu cầu trả phòng
        </button>
      </div>
    </DialogSurface>
  );
}
