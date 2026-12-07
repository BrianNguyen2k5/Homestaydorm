import type { WorkspaceRecords } from "./WorkspaceRecordsProvider";
import type { WorkspaceView } from "./views";

type Filters = {
  searchTerm: string;
  filterStatus: string;
  filterType: string;
  filterGender: string;
};

export function filterWorkspaceRecords(
  records: WorkspaceRecords,
  activeTab: WorkspaceView,
  filters: Filters,
) {
  const {
    rawRegistrations,
    rawSchedules,
    rawDeposits,
    rawContracts,
    rawCheckouts,
    rawRefundReports,
    rawRoomsData,
    rawRoomAssets,
    rawUsers,
    rawAssets,
    rawServices,
    rawRules,
  } = records;
  const { searchTerm, filterStatus, filterType, filterGender } = filters;

  const term = searchTerm.trim().toLowerCase();
  const matchesSearch = (...fields: unknown[]) =>
    !term ||
    fields.some((field) =>
      String(field ?? "")
        .toLowerCase()
        .includes(term),
    );

  const registrations = rawRegistrations
    .filter((item) => {
      if (
        !matchesSearch(
          item.ma_phieu_dk,
          item.maPhieuDK,
          item.hoTen,
          item.khachHang,
          item.ho_ten,
          item.soDienThoai,
          item.phone,
          item.so_dien_thoai,
          item.cccd,
          item.khu_vuc_mong_muon,
          item.khuVucMongMuon,
        )
      )
        return false;
      const statusVal = item.trang_thai ?? item.trangThai ?? "";
      if (filterStatus && statusVal !== filterStatus) return false;

      const typeVal = item.hinh_thuc_dat_phong ?? item.hinhThucDatPhong ?? "";
      if (filterType && typeVal !== filterType) return false;

      const genderVal = item.gioi_tinh ?? item.gioiTinh ?? "";
      if (filterGender && genderVal !== filterGender) return false;
      return true;
    })
    .sort((a, b) =>
      String(b.ma_phieu_dk || b.maPhieuDK || "").localeCompare(
        String(a.ma_phieu_dk || a.maPhieuDK || ""),
      ),
    );

  const schedules = rawSchedules.filter((item) => {
    if (
      !matchesSearch(
        item.ma_lich,
        item.maLich,
        item.khachHang,
        item.hoTen,
        item.ho_ten,
        item.phone,
        item.soDienThoai,
        item.so_dien_thoai,
        Array.isArray(item.rooms)
          ? item.rooms.join(", ")
          : String(item.rooms ?? ""),
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const deposits = rawDeposits.filter((item) => {
    if (
      !matchesSearch(
        item.ma_phieu_dc,
        item.maPhieuDC,
        item.khachHang,
        item.hoTen,
        item.ho_ten,
        item.cccd,
        item.phone,
        item.soDienThoai,
        item.so_dien_thoai,
        item.rooms,
        item.beds,
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const contracts = rawContracts
    .filter((item) => {
      if (
        !matchesSearch(
          item.maHopDong,
          item.ma_hop_dong,
          item.khachHang,
          item.hoTen,
          item.ho_ten,
          item.cccd,
          item.phone,
          item.soDienThoai,
          item.so_dien_thoai,
          item.phongGiuong,
          item.phong_giuong,
        )
      )
        return false;
      const statusVal = item.trangThai ?? item.trang_thai ?? "";
      if (filterStatus && statusVal !== filterStatus) return false;
      if (
        activeTab === "hd_pt" &&
        !["Chờ thanh toán kỳ đầu", "Đang hoạt động"].includes(statusVal)
      )
        return false;
      return true;
    })
    .sort((a, b) =>
      String(b.maHopDong || b.ma_hop_dong || "").localeCompare(
        String(a.maHopDong || a.ma_hop_dong || ""),
      ),
    );

  const checkouts = rawCheckouts.filter((item) => {
    if (
      !matchesSearch(
        item.maPhieuTP,
        item.ma_phieu_tp,
        item.maHopDong,
        item.ma_hop_dong,
        item.khachHang,
        item.hoTen,
        item.ho_ten,
        item.phone,
        item.soDienThoai,
        item.so_dien_thoai,
        item.phongGiuong,
        item.phong_giuong,
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const refundReports = rawRefundReports.filter((item) => {
    if (
      !matchesSearch(
        item.maPhieuHuy,
        item.ma_phieu_huy,
        item.maPhieuDC,
        item.ma_phieu_dc,
        item.khachHang,
        item.hoTenKhachHang,
        item.hoTen,
        item.ho_ten,
        item.lyDoHuy,
        item.ly_do_huy,
        item.owner,
        item.hoTenKeToan,
        item.ma_nv_ke_toan,
      )
    )
      return false;
    return true;
  });

  const users = rawUsers.filter((item) => {
    if (
      !matchesSearch(
        item.ma_nd,
        item.ho_ten,
        item.email,
        item.so_dien_thoai,
        item.loai_nd,
      )
    )
      return false;
    if (filterStatus && item.trang_thai !== filterStatus) return false;
    return true;
  });

  const assets = rawAssets.filter((item) => {
    if (
      !matchesSearch(item.ma_tai_san, item.ten_tai_san, item.gia_tien_tai_san)
    )
      return false;
    return true;
  });

  const roomAssets = rawRoomAssets.filter((item) => {
    if (
      !matchesSearch(
        item.ma_tai_san,
        item.ten_tai_san,
        item.ma_phong,
        item.trang_thai,
      )
    )
      return false;
    if (filterStatus && item.trang_thai !== filterStatus) return false;
    return true;
  });

  const services = rawServices.filter((item) => {
    if (
      !matchesSearch(item.ma_dv, item.ten_dv, item.don_vi_tinh, item.tinh_trang)
    )
      return false;
    const statusVal = item.tinh_trang ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const rules = rawRules.filter((item) => {
    if (!matchesSearch(item.code, item.name, item.desc, item.type, item.status))
      return false;
    const statusVal = item.status ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const roomsData = {
    rooms: (rawRoomsData.rooms || []).filter((item) => {
      if (
        !matchesSearch(
          item.ma_phong,
          item.so_phong,
          item.gioi_tinh_cho_phep,
          item.trang_thai,
        )
      )
        return false;
      if (filterStatus && item.trang_thai !== filterStatus) return false;
      if (filterGender && item.gioi_tinh_cho_phep !== filterGender)
        return false;
      return true;
    }),
    beds: (rawRoomsData.beds || []).filter((item) => {
      if (
        !matchesSearch(
          item.ma_phong,
          `giường ${item.stt_giuong}`,
          item.trang_thai,
        )
      )
        return false;
      if (filterStatus && item.trang_thai !== filterStatus) return false;
      return true;
    }),
  };

  return {
    registrations,
    schedules,
    deposits,
    contracts,
    checkouts,
    refundReports,
    users,
    assets,
    roomAssets,
    services,
    rules,
    roomsData,
  };
}
