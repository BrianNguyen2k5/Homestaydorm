import { DepositCustomerLookup } from "./DepositCustomerLookup";
import { DepositRoomSelection } from "./DepositRoomSelection";
import {
  DialogSurface,
  DialogCloseButton,
} from "@/features/contracts/components/shared/DialogSurface";
import { createDeposit } from "@/features/contracts/api";
import { format } from "date-fns";

import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "currentUser"
    | "depositSelectionSearch"
    | "formData"
    | "handleAction"
    | "lookupLoading"
    | "rawContracts"
    | "rawRoomsData"
    | "rawUsers"
    | "setActiveModal"
    | "setDepositSelectionSearch"
    | "setFormData"
    | "setLookupLoading"
  >;
};

export default function CreateDepositDialog({ model }: Props) {
  const {
    actionBusy,
    currentUser,
    formData,
    handleAction,
    rawContracts,
    rawUsers,
    setActiveModal,
    setFormData,
  } = model;
  return (
    <DialogSurface
      className="w-full max-w-4xl bg-white border border-neutral-300 rounded shadow-lg overflow-hidden"
      label="Lập Phiếu Đặt Cọc"
    >
      <div className="bg-[#F9FAFB] border-b border-neutral-300 px-6 py-4 flex justify-between items-center">
        <h3 className="text-lg font-bold text-neutral-900">
          Lập Phiếu Đặt Cọc
        </h3>
        <DialogCloseButton
          onClick={() => setActiveModal(null)}
          className="text-neutral-400 hover:text-neutral-700 text-2xl font-bold leading-none"
          glyph="×"
        />
      </div>

      <div className="p-6 space-y-6">
        {/* Top Row: CCCD Input lookup */}
        <DepositCustomerLookup model={model} />

        {/* Grid 2 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Mã Phiếu Đặt Cọc */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                Mã Phiếu Đặt Cọc (MaPhieuDC)
              </label>
              <input
                type="text"
                className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                value="PDC007 (Tự động phát sinh)"
                disabled
              />
            </div>

            {/* Số CCCD Khách Hàng */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                Số CCCD Khách Hàng (CCCD)
              </label>
              <input
                type="text"
                className={`w-full border border-neutral-300 p-2 text-sm rounded-sm focus:outline-none ${
                  formData.maKH
                    ? "bg-neutral-100 cursor-not-allowed"
                    : "bg-white"
                }`}
                value={formData.cccd || ""}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setFormData({ ...formData, cccd: val });
                }}
                maxLength={12}
                placeholder="Nhập CCCD..."
                readOnly={!!formData.maKH}
              />
            </div>

            {/* Customer personal details (displayed when CCCD is entered or filled) */}
            <div className="border border-neutral-200 bg-neutral-50/50 p-3 rounded space-y-2">
              <p className="text-xs font-bold text-neutral-500 uppercase">
                Thông tin khách hàng
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block font-bold text-neutral-600 mb-0.5">
                    Họ tên
                  </label>
                  <input
                    type="text"
                    className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                    value={formData.hoTen || ""}
                    readOnly={true}
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-600 mb-0.5">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                    value={formData.soDienThoai || ""}
                    readOnly={true}
                  />
                </div>
              </div>
            </div>

            {/* Rental Type */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                Hình thức thuê
              </label>
              <select
                className="w-full border border-neutral-300 p-2 text-sm bg-white rounded-sm focus:outline-none cursor-pointer"
                value={formData.type || "Đặt giường"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    type: e.target.value,
                    selectionIds: [],
                    selectionInput: "",
                  })
                }
              >
                <option value="Đặt giường">Đặt giường (Thuê giường lẻ)</option>
                <option value="Phong">Đặt phòng (Thuê nguyên căn phòng)</option>
              </select>
            </div>

            {/* Searchable Combobox for Room/Bed */}
            <DepositRoomSelection model={model} />

            {/* Hạn Thanh Toán */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                Hạn Thanh Toán (HanThanhToan)
              </label>
              <input
                type="text"
                className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm font-semibold text-neutral-700"
                value={formData.hanThanhToanDisplay || ""}
                readOnly
                disabled
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* NV Sale phụ trách */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                NV Sale phụ trách (MaNV_Sale)
              </label>
              <input
                type="text"
                className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                value={`${currentUser.id || "NV02"} (${currentUser.name || "Nhân viên Sale demo"})`}
                disabled
              />
            </div>

            {/* Mã Phiếu Đăng Ký */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                Mã Phiếu Đăng Ký (MaPhieuDK)
              </label>
              <input
                type="text"
                className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                placeholder="Tự động điền sau khi tìm kiếm..."
                value={formData.maPhieuDK || ""}
                readOnly
              />
            </div>

            {/* Contact details */}
            <div className="border border-neutral-200 bg-neutral-50/50 p-3 rounded space-y-2">
              <p className="text-xs font-bold text-neutral-500 uppercase">
                Email & Ngày sinh
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block font-bold text-neutral-600 mb-0.5">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                    value={formData.email || ""}
                    readOnly={true}
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-600 mb-0.5">
                    Ngày sinh
                  </label>
                  <input
                    type="date"
                    className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                    value={formData.ngaySinh || ""}
                    readOnly={true}
                  />
                </div>
              </div>
            </div>

            {/* Ngày Nhận Phòng Dự Kiến */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                Ngày Nhận Phòng Dự Kiến (NgayNhanPhong)
              </label>
              <input
                type="date"
                className="w-full border border-neutral-300 p-2 text-sm bg-white rounded-sm focus:outline-none"
                value={formData.ngayNhanPhong || ""}
                onChange={(e) =>
                  setFormData({ ...formData, ngayNhanPhong: e.target.value })
                }
                min={(() => {
                  if (!formData.hanThanhToan)
                    return new Date().toISOString().slice(0, 10);
                  try {
                    const date = new Date(formData.hanThanhToan);
                    date.setDate(date.getDate() + 1);
                    return date.toISOString().slice(0, 10);
                  } catch {
                    return new Date().toISOString().slice(0, 10);
                  }
                })()}
              />
            </div>

            {/* NV Kế Toán Nhận Duyệt */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                NV Kế Toán Nhận Duyệt (MaNV_KeToan)
              </label>
              <select
                className="w-full border border-neutral-300 p-2 text-sm bg-white focus:outline-none cursor-pointer rounded-sm"
                value={formData.maKeToan || ""}
                onChange={(e) =>
                  setFormData({ ...formData, maKeToan: e.target.value })
                }
              >
                <option value="">Chọn từ danh sách</option>
                {rawUsers
                  .filter(
                    (u) =>
                      u.loai_nd === "accounting" ||
                      u.loai_nd === "Kế toán" ||
                      u.loai_nd === "ke_toan" ||
                      u.ma_nd?.startsWith("NVKT"),
                  )
                  .map((acc) => (
                    <option key={acc.ma_nd} value={acc.ma_nd}>
                      {acc.ho_ten} ({acc.ma_nd})
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="bg-[#F9FAFB] border-t border-neutral-300 px-6 py-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          className="bg-[#F3F4F6] text-black font-semibold border border-neutral-300 px-5 py-2 text-sm hover:bg-neutral-200 transition rounded-sm"
        >
          Hủy Bỏ / Quay Lại
        </button>
        <button
          type="button"
          onClick={() => {
            if (!formData.maPhieuDK) {
              alert(
                "Vui lòng thực hiện tìm kiếm khách hàng ở trên bằng CCCD hoặc Số điện thoại để tự động điền và liên kết Mã phiếu đăng ký.",
              );
              return;
            }
            if (!formData.hoTen || !formData.soDienThoai || !formData.cccd) {
              alert(
                "Vui lòng nhập đầy đủ thông tin khách hàng (Họ tên, SĐT, CCCD).",
              );
              return;
            }
            const cleanPhone = String(formData.soDienThoai).replace(/\D/g, "");
            if (cleanPhone.length !== 10) {
              alert("Số điện thoại phải có đúng 10 chữ số.");
              return;
            }
            const cleanCCCD = String(formData.cccd).replace(/\D/g, "");
            if (cleanCCCD.length !== 12) {
              alert("Số CCCD phải có đúng 12 chữ số.");
              return;
            }

            // Kiểm tra khách hàng có hợp đồng đang hoạt động trong dữ liệu có sẵn
            const activeContract = rawContracts.find((c) => {
              const ccc = String(c.cccd || "").replace(/\D/g, "");
              const ph = String(
                c.soDienThoai || c.so_dien_thoai || c.phone || "",
              ).replace(/\D/g, "");
              const status = c.trangThai || c.trang_thai || "";
              const isOccupying = status !== "Đã thanh lý" && status !== "Hủy";
              return isOccupying && (ccc === cleanCCCD || ph === cleanPhone);
            });
            if (activeContract) {
              alert(
                `Khách hàng hiện đang có hợp đồng hoạt động (Mã HĐ: ${activeContract.maHopDong || activeContract.ma_hop_dong}, Trạng thái: ${activeContract.trangThai || activeContract.trang_thai}). Từ chối lập phiếu mới.`,
              );
              return;
            }
            if (!formData.selectionIds || formData.selectionIds.length === 0) {
              alert("Vui lòng chọn phòng/giường để đặt cọc.");
              return;
            }
            if (!formData.hanThanhToan) {
              alert("Vui lòng chọn hạn thanh toán.");
              return;
            }
            if (!formData.ngayNhanPhong) {
              alert("Vui lòng chọn ngày nhận phòng dự kiến.");
              return;
            }

            const todayStr = new Date().toISOString().slice(0, 10);
            if (formData.hanThanhToan < todayStr) {
              alert("Hạn thanh toán không được ở trong quá khứ.");
              return;
            }
            if (formData.ngayNhanPhong < todayStr) {
              alert("Ngày nhận phòng dự kiến không được ở trong quá khứ.");
              return;
            }
            if (formData.ngayNhanPhong <= formData.hanThanhToan) {
              alert("Ngày nhận phòng phải sau hạn thanh toán.");
              return;
            }

            const activeSchedule = (formData.schedules || []).find(
              (s: any) => s.maPhieuDk === formData.maPhieuDK,
            );
            if (activeSchedule && activeSchedule.ngayHen) {
              const henDate = new Date(activeSchedule.ngayHen);
              const nhanDate = new Date(formData.ngayNhanPhong);
              if (nhanDate.getTime() <= henDate.getTime()) {
                alert(
                  `Ngày nhận phòng dự kiến phải sau ngày hẹn của lịch xem phòng (${format(henDate, "dd/MM/yyyy HH:mm")}).`,
                );
                return;
              }
            }

            void handleAction(
              () =>
                createDeposit({
                  ...formData,
                  maNVSale: currentUser.id || "ND_001",
                }),
              "Đã khởi tạo phiếu cọc nháp thành công.",
            );
          }}
          className="bg-[#10B981] text-white font-bold px-6 py-2 text-sm hover:bg-[#059669] transition rounded-sm"
          disabled={actionBusy}
        >
          Lưu & Xác Nhận
        </button>
      </div>
    </DialogSurface>
  );
}
