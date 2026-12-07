import { getErrorMessage } from "../../utils";
import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { createInitialReceipt } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import {
  selectedContractMemberCount,
  selectedContractMembers,
} from "@/features/contracts/workflows/leases/contract-members";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "apiError"
    | "formData"
    | "selectedItem"
    | "setActionBusy"
    | "setActionMessage"
    | "setActiveModal"
    | "setApiError"
    | "setFormData"
  >;
};

export default function CreateInitialReceiptDialog({
  model: {
    actionBusy,
    apiError,
    formData,
    selectedItem,
    setActionBusy,
    setActionMessage,
    setActiveModal,
    setApiError,
    setFormData,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded border border-neutral-300 bg-white p-6 shadow-lg"
      label="Lập Phiếu Thu Kỳ Đầu"
    >
      <div className="flex flex-col gap-3 border-b border-neutral-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
            Phiếu thu kỳ đầu
          </p>
          <h3 className="mt-1 text-2xl font-bold">Lập Phiếu Thu Kỳ Đầu</h3>
          <p className="mt-1 text-sm text-neutral-500">
            Kiểm tra thông tin hợp đồng, khách thuê và phòng trước khi lưu phiếu
            thu.
          </p>
        </div>
        <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Chưa thanh toán
        </span>
      </div>

      {apiError && (
        <div className="mt-4 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span className="font-bold">Lỗi: </span>
          {apiError}
        </div>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <section className="rounded border border-neutral-200 bg-neutral-50 p-4">
          <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-500">
            Người thuê
          </h4>
          <div className="mt-3 space-y-2 text-sm">
            <p>
              <span className="text-neutral-500">Họ tên:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.khachHang ||
                  selectedItem?.hoTen ||
                  "Chưa có dữ liệu"}
              </span>
            </p>
            <p>
              <span className="text-neutral-500">Số điện thoại:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.soDienThoai ||
                  selectedItem?.phone ||
                  "Chưa có dữ liệu"}
              </span>
            </p>
            <p>
              <span className="text-neutral-500">CCCD:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.cccd || "Chưa có dữ liệu"}
              </span>
            </p>
            <p>
              <span className="text-neutral-500">Số người ở:</span>{" "}
              <span className="font-semibold">
                {selectedContractMemberCount(selectedItem)} người
              </span>
            </p>
            <p className="leading-6">
              <span className="text-neutral-500">Thành viên:</span>{" "}
              <span className="font-semibold">
                {selectedContractMembers(selectedItem).length > 0
                  ? selectedContractMembers(selectedItem).join(", ")
                  : "Không có người đi kèm"}
              </span>
            </p>
          </div>
        </section>

        <section className="rounded border border-neutral-200 bg-neutral-50 p-4">
          <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-500">
            Phòng và hợp đồng
          </h4>
          <div className="mt-3 space-y-2 text-sm">
            <p>
              <span className="text-neutral-500">Mã hợp đồng:</span>{" "}
              <span className="font-semibold">{selectedItem?.maHopDong}</span>
            </p>
            <p>
              <span className="text-neutral-500">Phòng/Giường:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.phongGiuong || "Chưa có dữ liệu"}
              </span>
            </p>
            <p>
              <span className="text-neutral-500">Ngày bắt đầu:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.ngayBD || "Chưa có dữ liệu"}
              </span>
            </p>
            <p>
              <span className="text-neutral-500">Ngày kết thúc:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.ngayKT || "Chưa có dữ liệu"}
              </span>
            </p>
            <p>
              <span className="text-neutral-500">Thời hạn thuê:</span>{" "}
              <span className="font-semibold">
                {selectedItem?.soThangThue || "-"} tháng
              </span>
            </p>
            <p>
              <span className="text-neutral-500">Trạng thái HĐ:</span>{" "}
              <span className="font-semibold text-amber-700">
                {selectedItem?.trangThai}
              </span>
            </p>
          </div>
        </section>
      </div>

      <section className="mt-4 rounded border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 bg-[#fbfcf8] px-4 py-3">
          <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
            Chi tiết khoản thu
          </h4>
        </div>
        <div className="divide-y divide-neutral-100 text-sm">
          <div className="grid grid-cols-[1fr_120px_150px] gap-3 px-4 py-3 max-sm:grid-cols-1">
            <div>
              <p className="font-semibold">Tiền thuê tháng đầu</p>
              <p className="mt-1 text-xs text-neutral-500">
                Tính theo tiền thuê phòng/giường trong hợp đồng.
              </p>
            </div>
            <div className="text-neutral-500 sm:text-right">1 tháng</div>
            <div className="font-semibold text-neutral-900 sm:text-right">
              {formatCurrency(selectedItem?.tienThuePhongGiuong || 0)}
            </div>
          </div>
          <div className="grid grid-cols-[1fr_120px_150px] gap-3 px-4 py-3 max-sm:grid-cols-1">
            <div>
              <p className="font-semibold">Phí cố định khởi tạo</p>
              <p className="mt-1 text-xs text-neutral-500">
                Internet, vệ sinh và thiết lập ban đầu.
              </p>
            </div>
            <div className="text-neutral-500 sm:text-right">1 lần</div>
            <div className="font-semibold text-neutral-900 sm:text-right">
              {formatCurrency(450000)}
            </div>
          </div>
        </div>
        <div className="grid gap-3 border-t border-emerald-100 bg-emerald-50 px-4 py-4 sm:grid-cols-[1fr_220px] sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.1em] text-emerald-800">
              Tổng tiền thanh toán kỳ đầu
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Không bao gồm điện, nước hoặc chi phí phát sinh sau khi vào ở.
            </p>
          </div>
          <input
            type="text"
            className="w-full border-0 bg-transparent px-0 py-0 text-right text-lg font-bold text-emerald-800 shadow-none outline-none"
            value={formatCurrency(Number(formData.total || 0))}
            readOnly
          />
        </div>
      </section>

      <div className="mt-4 grid items-stretch gap-4 md:grid-cols-[1fr_1.4fr]">
        <label className="flex h-full flex-col">
          <span className="mb-1 block text-xs font-bold uppercase tracking-[0.1em] text-neutral-500">
            Phương thức dự kiến
          </span>
          <select
            className="min-h-[48px] flex-1 rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
            value={formData.paymentMethod || "Tiền mặt"}
            onChange={(e) =>
              setFormData({ ...formData, paymentMethod: e.target.value })
            }
          >
            <option value="Tiền mặt">Tiền mặt</option>
            <option value="Banking">Banking</option>
          </select>
        </label>
        <div className="flex min-h-[48px] items-center rounded border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
          Phiếu thu kỳ đầu chỉ gồm tiền phòng và phí cố định khởi tạo. Kế toán
          không nhập chỉ số điện nước ở bước này.
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
          onClick={async () => {
            setActionBusy(true);
            setApiError("");
            setActionMessage("");
            try {
              await createInitialReceipt(selectedItem.maHopDong, {
                total: formData.total,
                paymentMethod: formData.paymentMethod,
                startDate: selectedItem.ngayBD,
                endDate: selectedItem.ngayKT,
              });
              setActionMessage(
                "Đã lưu phiếu thu kỳ đầu ở trạng thái Chưa thanh toán. Chọn cách xử lý tiếp theo.",
              );
              setActiveModal("initialReceiptDecision");
            } catch (e) {
              setApiError(getErrorMessage(e, "Thao tác thất bại."));
            } finally {
              setActionBusy(false);
            }
          }}
          disabled={actionBusy}
        >
          Lưu
        </button>
      </div>
    </DialogSurface>
  );
}
