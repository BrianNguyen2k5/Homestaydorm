import type { WorkspaceView } from "./views";

export const showStatusFilter = (activeTab: WorkspaceView) => {
  return [
    "pdk",
    "lxp",
    "duyet_coc",
    "banking",
    "hd",
    "hd_pt",
    "bbg",
    "ptp",
    "doi_soat",
    "tp",
    "phong",
    "admin_users",
    "admin_rooms",
    "admin_beds",
    "admin_assets",
    "admin_services",
    "admin_rules",
    "admin_rental_conditions",
  ].includes(activeTab);
};

export const getStatusOptions = (
  activeTab: WorkspaceView,
): { label: string; value: string }[] => {
  switch (activeTab) {
    case "pdk":
      return [
        { label: "Chờ xử lý", value: "Chờ xử lý" },
        { label: "Đang đặt cọc", value: "Đang đặt cọc" },
        { label: "Hoàn tất", value: "Hoàn tất" },
        { label: "Hủy", value: "Hủy" },
      ];
    case "lxp":
      return [
        { label: "Chờ xem", value: "Chờ xem" },
        { label: "Đã xem", value: "Đã xem" },
        { label: "Thành công", value: "Thành công" },
        { label: "Không được xem", value: "Không được xem" },
        { label: "Hủy", value: "Hủy" },
      ];
    case "pdc":
    case "duyet_coc":
    case "banking":
      return [
        { label: "Chờ xử lý", value: "Chờ xử lý" },
        { label: "Đã đặt cọc", value: "Đã đặt cọc" },
        { label: "Chờ duyệt", value: "Chờ duyệt" },
        { label: "Hủy đặt cọc", value: "Hủy đặt cọc" },
        { label: "Hoàn cọc", value: "Hoàn cọc" },
      ];
    case "hd":
    case "bbg":
      return [
        { label: "Chờ thanh toán kỳ đầu", value: "Chờ thanh toán kỳ đầu" },
        { label: "Chờ bàn giao", value: "Chờ bàn giao" },
        { label: "Đang hoạt động", value: "Đang hoạt động" },
        { label: "Đã thanh lý", value: "Đã thanh lý" },
      ];
    case "hd_pt":
      return [
        { label: "Chờ thanh toán kỳ đầu", value: "Chờ thanh toán kỳ đầu" },
        { label: "Đang hoạt động", value: "Đang hoạt động" },
      ];
    case "ptp":
    case "doi_soat":
    case "tp":
      return [
        {
          label: "Chờ ghi nhận tình trạng tài sản",
          value: "Chờ ghi nhận tình trạng tài sản",
        },
        {
          label: "Đã ghi nhận tình trạng tài sản",
          value: "Đã ghi nhận tình trạng tài sản",
        },
        {
          label: "Chờ xác nhận bảng đối soát",
          value: "Chờ xác nhận bảng đối soát",
        },
        { label: "Khách hàng xác nhận", value: "Khách hàng xác nhận" },
        { label: "Đã thanh toán", value: "Đã thanh toán" },
        { label: "Đã hủy", value: "Hủy" },
      ];
    case "phong":
    case "admin_rooms":
    case "admin_beds":
      return [
        { label: "Trống", value: "Trống" },
        { label: "Đã đặt", value: "Đã đặt" },
        { label: "Có người ở", value: "Có người ở" },
        { label: "Bảo trì", value: "Bảo trì" },
      ];
    case "admin_users":
      return [
        { label: "Hoạt động", value: "Hoạt động" },
        { label: "Khóa", value: "Khóa" },
      ];
    case "admin_assets":
      return [
        { label: "Tốt", value: "Tốt" },
        { label: "Hỏng", value: "Hỏng" },
        { label: "Đang bảo trì", value: "Đang bảo trì" },
      ];
    case "admin_services":
      return [
        { label: "Hoạt động", value: "Hoạt động" },
        { label: "Ngừng hoạt động", value: "Ngừng hoạt động" },
      ];
    case "admin_rules":
    case "admin_rental_conditions":
      return [
        { label: "Hoạt động", value: "Hoạt động" },
        { label: "Vô hiệu", value: "Vô hiệu" },
      ];
    default:
      return [];
  }
};
