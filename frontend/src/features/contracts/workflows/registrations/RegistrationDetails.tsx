import { formatCurrency, formatDisplayDate } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "editRegData" | "isEditingReg" | "selectedItem" | "setEditRegData"
  >;
};

export function RegistrationDetails({
  model: { editRegData, isEditingReg, selectedItem, setEditRegData },
}: Props) {
  if (!selectedItem) return null;

  return (
    <div className="col-span-1 md:col-span-2 space-y-6">
      {/* Section 1: Thông tin chung (Chỉ đọc) */}
      <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
        <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
          Thông tin chung & Khách hàng
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Mã phiếu đăng ký
            </span>
            <span className="font-mono font-bold text-neutral-800">
              {selectedItem.ma_phieu_dk}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Ngày lập
            </span>
            <span className="font-semibold text-neutral-800">
              {formatDisplayDate(selectedItem.ngay_lap)}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Trạng thái
            </span>
            <div>
              {isEditingReg ? (
                <select
                  className="border border-neutral-300 p-1 text-sm bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={editRegData.trangThai || "Chờ xử lý"}
                  onChange={(e) =>
                    setEditRegData({
                      ...editRegData,
                      trangThai: e.target.value,
                    })
                  }
                >
                  <option value="Chờ xử lý">Chờ xử lý</option>
                  <option value="Hủy">Hủy</option>
                </select>
              ) : (
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    selectedItem.trang_thai === "Chờ xử lý"
                      ? "bg-amber-100 text-amber-800"
                      : selectedItem.trang_thai === "Đang đặt cọc"
                        ? "bg-blue-100 text-blue-800"
                        : selectedItem.trang_thai === "Hoàn tất" ||
                            selectedItem.trang_thai === "Thành công"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                  }`}
                >
                  {selectedItem.trang_thai}
                </span>
              )}
            </div>
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Họ và tên khách hàng
            </span>
            <span className="font-bold text-neutral-800">
              {selectedItem.hoTen}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Số CCCD
            </span>
            <span className="font-semibold text-neutral-800">
              {selectedItem.cccd}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Giới tính
            </span>
            <span className="font-semibold text-neutral-800">
              {selectedItem.gioi_tinh || selectedItem.gioiTinh || "Nam/Nữ"}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Email
            </span>
            {isEditingReg ? (
              <input
                type="email"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={editRegData.email || ""}
                onChange={(e) =>
                  setEditRegData({
                    ...editRegData,
                    email: e.target.value,
                  })
                }
                placeholder="example@gmail.com"
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.email || "Chưa cập nhật"}
              </span>
            )}
          </div>
          <div>
            <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
              Ngày sinh
            </span>
            {isEditingReg ? (
              <input
                type="date"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={editRegData.ngaySinh || ""}
                onChange={(e) =>
                  setEditRegData({
                    ...editRegData,
                    ngaySinh: e.target.value,
                  })
                }
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.ngay_sinh
                  ? formatDisplayDate(selectedItem.ngay_sinh)
                  : "Chưa cập nhật"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Yêu cầu đăng ký thuê */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-4">
        <h4 className="text-xs font-bold text-[#172018] uppercase tracking-wider border-b pb-2">
          Nhu cầu & Thông tin thuê phòng
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {/* Số điện thoại */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Số điện thoại liên lạc{" "}
              <span className="text-red-500">{isEditingReg && "*"}</span>
            </label>
            {isEditingReg ? (
              <input
                type="text"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={editRegData.soDienThoai || ""}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setEditRegData({ ...editRegData, soDienThoai: val });
                }}
                maxLength={10}
                placeholder="Nhập 10 chữ số..."
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.soDienThoai}
              </span>
            )}
          </div>

          {/* Hình thức đặt */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Hình thức đặt
            </label>
            {isEditingReg ? (
              <select
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={editRegData.hinhThucDatPhong || "Đặt giường"}
                onChange={(e) =>
                  setEditRegData({
                    ...editRegData,
                    hinhThucDatPhong: e.target.value,
                  })
                }
              >
                <option value="Đặt giường">Đặt giường (ở ghép)</option>
                <option value="Đặt phòng">Đặt phòng (nguyên phòng)</option>
              </select>
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.hinh_thuc_dat_phong}
              </span>
            )}
          </div>

          {/* Khu vực mong muốn */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Khu vực mong muốn
            </label>
            {isEditingReg ? (
              <input
                type="text"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={editRegData.khuVucMongMuon || ""}
                onChange={(e) =>
                  setEditRegData({
                    ...editRegData,
                    khuVucMongMuon: e.target.value,
                  })
                }
                placeholder="Nhập quận/huyện..."
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.khu_vuc_mong_muon || "Chưa chọn"}
              </span>
            )}
          </div>

          {/* Mức giá mong muốn */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Mức giá mong muốn
            </label>
            {isEditingReg ? (
              <div className="relative">
                <input
                  type="text"
                  className="w-full border border-neutral-300 rounded-lg p-2 pr-10 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                  value={
                    editRegData.mucGia !== undefined ? editRegData.mucGia : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setEditRegData({
                      ...editRegData,
                      mucGia: val ? Number(val) : "",
                    });
                  }}
                  placeholder="Nhập mức giá..."
                />
                <span className="absolute right-3 top-2.5 text-xs text-neutral-400 font-semibold">
                  VND
                </span>
              </div>
            ) : (
              <span className="font-semibold text-neutral-800">
                {formatCurrency(selectedItem.muc_gia)}
              </span>
            )}
          </div>

          {/* Thời gian thuê */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Thời gian thuê (Tháng){" "}
              <span className="text-red-500">{isEditingReg && "*"}</span>
            </label>
            {isEditingReg ? (
              <input
                type="text"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={
                  editRegData.thoiGianThue !== undefined
                    ? editRegData.thoiGianThue
                    : ""
                }
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setEditRegData({
                    ...editRegData,
                    thoiGianThue: val ? Number(val) : "",
                  });
                }}
                placeholder="Ví dụ: 6, 12 tháng"
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.thoi_gian_thue} tháng
              </span>
            )}
          </div>

          {/* Ngày dự kiến vào */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Ngày dự kiến dọn vào{" "}
              <span className="text-red-500">{isEditingReg && "*"}</span>
            </label>
            {isEditingReg ? (
              <input
                type="date"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={editRegData.ngayDuKienVaoO || ""}
                onChange={(e) =>
                  setEditRegData({
                    ...editRegData,
                    ngayDuKienVaoO: e.target.value,
                  })
                }
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {formatDisplayDate(selectedItem.ngay_du_kien_vao_o)}
              </span>
            )}
          </div>

          {/* Số lượng khách ở */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Số lượng khách ở{" "}
              <span className="text-red-500">{isEditingReg && "*"}</span>
            </label>
            {isEditingReg ? (
              <input
                type="number"
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                value={
                  editRegData.soLuong !== undefined ? editRegData.soLuong : 1
                }
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value));
                  setEditRegData({
                    ...editRegData,
                    soLuong: val,
                  });
                }}
                min={1}
              />
            ) : (
              <span className="font-semibold text-neutral-800">
                {selectedItem.so_luong || 1} người
              </span>
            )}
          </div>

          {/* Tiêu chí khác */}
          <div className="col-span-1 md:col-span-2 space-y-1">
            <label className="block text-xs font-bold text-neutral-600 uppercase">
              Yêu cầu / Tiêu chí khác
            </label>
            {isEditingReg ? (
              <textarea
                className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white h-20 resize-none"
                value={editRegData.tieuChiKhac || ""}
                onChange={(e) =>
                  setEditRegData({
                    ...editRegData,
                    tieuChiKhac: e.target.value,
                  })
                }
                placeholder="Mô tả tiêu chí phòng mong muốn..."
              />
            ) : (
              <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100 text-neutral-700 min-h-[50px]">
                {selectedItem.tieu_chi_khac || "Không có yêu cầu đặc biệt"}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
