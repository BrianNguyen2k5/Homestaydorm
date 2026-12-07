import { Pagination } from "@/features/contracts/components/shared/Pagination";
import { formatCurrency } from "@/features/contracts/utils";
import { toInputDateString } from "@/features/contracts/components/shared/date-values";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "itemsPerPage"
    | "registrations"
    | "registrationsPage"
    | "setActiveModal"
    | "setEditRegData"
    | "setFormData"
    | "setIsEditingReg"
    | "setRegistrationsPage"
    | "setSelectedItem"
    | "skipEditRegResetRef"
  >;
};

export default function RegistrationsPanel({
  model: {
    itemsPerPage,
    registrations,
    registrationsPage,
    setActiveModal,
    setEditRegData,
    setFormData,
    setIsEditingReg,
    setRegistrationsPage,
    setSelectedItem,
    skipEditRegResetRef,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Danh sách phiếu đăng ký</h3>
        <button
          className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
          onClick={() => {
            setFormData({
              gioiTinh: "Nam",
              hinhThucDatPhong: "Đặt giường",
              soLuong: 1,
              thoiGianThue: 6,
            });
            setActiveModal("createRegistration");
          }}
        >
          Lập phiếu đăng ký mới
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã phiếu</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">SĐT</th>
              <th className="p-3">CCCD</th>
              <th className="p-3">Hình thức</th>
              <th className="p-3">Khu vực mong muốn</th>
              <th className="p-3">Mức giá</th>
              <th className="p-3">Thời gian</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-3 text-center text-neutral-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              registrations
                .slice(
                  (registrationsPage - 1) * itemsPerPage,
                  registrationsPage * itemsPerPage,
                )
                .map((p) => (
                  <tr
                    key={p.ma_phieu_dk}
                    className="cursor-pointer hover:bg-neutral-50"
                    onClick={() => {
                      setSelectedItem(p);
                      setActiveModal("viewDetails");
                    }}
                  >
                    <td className="p-3 font-semibold">{p.ma_phieu_dk}</td>
                    <td className="p-3">{p.hoTen}</td>
                    <td className="p-3">{p.soDienThoai}</td>
                    <td className="p-3">{p.cccd}</td>
                    <td className="p-3">{p.hinh_thuc_dat_phong}</td>
                    <td className="p-3">
                      {p.khu_vuc_mong_muon || "Chưa chọn"}
                    </td>
                    <td className="p-3">{formatCurrency(p.muc_gia)}</td>
                    <td className="p-3">{p.thoi_gian_thue} tháng</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                          p.trang_thai === "Chờ xử lý"
                            ? "bg-amber-100 text-amber-800"
                            : p.trang_thai === "Đang đặt cọc"
                              ? "bg-blue-100 text-blue-800"
                              : p.trang_thai === "Hoàn tất" ||
                                  p.trang_thai === "Thành công"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                        }`}
                      >
                        {p.trang_thai}
                      </span>
                    </td>
                    <td
                      className="p-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {(p.trang_thai === "Chờ xử lý" ||
                        p.trangThai === "Chờ xử lý") && (
                        <button
                          className="border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:bg-[#172018] hover:text-white rounded transition"
                          onClick={() => {
                            skipEditRegResetRef.current = true;
                            setSelectedItem(p);
                            setEditRegData({
                              soDienThoai: p.soDienThoai || "",
                              hinhThucDatPhong:
                                p.hinh_thuc_dat_phong || "Đặt giường",
                              khuVucMongMuon: p.khu_vuc_mong_muon || "",
                              mucGia: p.muc_gia || 0,
                              thoiGianThue: p.thoi_gian_thue || 6,
                              tieuChiKhac: p.tieu_chi_khac || "",
                              ngayDuKienVaoO: toInputDateString(
                                p.ngay_du_kien_vao_o,
                              ),
                              trangThai: p.trang_thai || "Chờ xử lý",
                              email: p.email || "",
                              ngaySinh: toInputDateString(p.ngay_sinh),
                              soLuong: p.so_luong || 1,
                            });
                            setIsEditingReg(true);
                            setActiveModal("viewDetails");
                          }}
                        >
                          Cập nhật
                        </button>
                      )}
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={registrationsPage}
        totalPages={Math.ceil(registrations.length / itemsPerPage)}
        onPageChange={setRegistrationsPage}
      />
    </div>
  );
}
