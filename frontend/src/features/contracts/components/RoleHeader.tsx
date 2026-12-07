import type { WorkspaceSection } from "../routes";
import type { UserAccount } from "../types";

const tabHeaderDetails: Record<
  WorkspaceSection,
  { title: string; description: string }
> = {
  pdk: {
    title: "Quản lý & Lập phiếu đăng ký",
    description:
      "Tiếp nhận thông tin nhu cầu khách thuê mới, lập phiếu đăng ký thuê phòng/giường.",
  },
  lxp: {
    title: "Quản lý & Lịch xem phòng",
    description:
      "Lên lịch hẹn và cập nhật kết quả dẫn khách đi xem phòng thực tế.",
  },
  pdc: {
    title: "Quản lý & Lập phiếu đặt cọc",
    description:
      "Lập phiếu giữ chỗ đặt cọc sau khi khách đồng ý thuê phòng/giường.",
  },
  hd: {
    title: "Lập và theo dõi hợp đồng thuê",
    description:
      "Lập hợp đồng từ khách đã đủ điều kiện thuê và quản lý thông tin người thuê.",
  },
  ptp: {
    title: "Yêu cầu trả phòng",
    description: "Tiếp nhận và xử lý các yêu cầu trả phòng từ khách thuê.",
  },
  duyet_coc: {
    title: "Đối soát & Duyệt tiền cọc",
    description: "Xử lý, duyệt thông tin thanh toán tiền cọc của khách hàng.",
  },
  hd_pt: {
    title: "Quản lý hợp đồng & Phiếu thu",
    description:
      "Lập phiếu thu kỳ đầu, xác nhận thanh toán kỳ đầu/thường kỳ cho hợp đồng.",
  },
  doi_soat: {
    title: "Đối soát trả phòng",
    description:
      "Duyệt đối soát biên bản thanh lý và hoàn trả tiền cọc cho khách thuê.",
  },
  huy_hop_dong: {
    title: "Báo cáo hủy lập hợp đồng",
    description:
      "Theo dõi và lập báo cáo các trường hợp hủy lập hợp đồng thuê.",
  },
  banking: {
    title: "Duyệt cọc banking",
    description:
      "Kiểm tra và xác nhận biên lai cọc qua chuyển khoản ngân hàng.",
  },
  bbg: {
    title: "Lập biên bản bàn giao",
    description:
      "Kiểm tra hiện trạng, lập biên bản bàn giao phòng/giường khi khách dọn vào.",
  },
  tp: {
    title: "Ghi nhận trả phòng",
    description:
      "Kiểm tra cơ sở vật chất, ghi nhận bàn giao trả phòng từ khách thuê.",
  },
  bb_tra_phong: {
    title: "Biên bản trả phòng",
    description:
      "Lập và tra cứu biên bản trả phòng sau khi hoàn tất thanh toán.",
  },
  phong: {
    title: "Trạng thái phòng & giường",
    description:
      "Theo dõi sơ đồ phòng, giường trống và trạng thái sử dụng thực tế.",
  },
  admin_users: {
    title: "Quản trị người dùng",
    description:
      "Quản lý tài khoản, phân quyền nhân sự và khách hàng trong hệ thống.",
  },
  admin_rooms: {
    title: "Quản trị phòng & giường",
    description: "Cấu hình chi nhánh, sơ đồ phòng, giường và giá thuê.",
  },
  admin_beds: {
    title: "Quản trị giường",
    description: "Cấu hình giá thuê và trạng thái giường trong từng phòng.",
  },
  admin_assets: {
    title: "Quản trị tài sản",
    description:
      "Quản lý danh mục cơ sở vật chất, trang thiết bị của các phòng.",
  },
  admin_services: {
    title: "Quản trị dịch vụ",
    description:
      "Cấu hình các loại dịch vụ tiện ích đi kèm và đơn giá áp dụng.",
  },
  admin_rules: {
    title: "Danh mục nội quy",
    description: "Cập nhật các nội quy của cơ sở lưu trú.",
  },
  admin_rental_conditions: {
    title: "Điều kiện thuê",
    description: "Cập nhật các điều kiện áp dụng khi lập hợp đồng thuê.",
  },
};

export function RoleHeader({
  currentUser,
  section,
}: {
  currentUser: UserAccount;
  section: WorkspaceSection;
}) {
  const details = tabHeaderDetails[section];

  return (
    <header className="flex flex-col gap-4 border-b border-[#d8ded4] pb-5 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-semibold text-[#61705b]">
          Giao diện của {currentUser.title}
        </p>
        <h2 className="mt-1 text-3xl font-semibold">{details.title}</h2>
        <p className="mt-2 max-w-3xl text-sm text-[#61705b]">
          {details.description}
        </p>
      </div>
    </header>
  );
}
