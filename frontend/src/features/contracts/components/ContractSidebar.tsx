import { useState } from "react";
import type { Role, UserAccount } from "../types";

export const ROLE_TABS: Record<Role, { label: string; value: string }[]> = {
  "Sale": [
    { label: "Lập phiếu đăng ký", value: "pdk" },
    { label: "Lịch xem phòng", value: "lxp" },
    { label: "Phiếu đặt cọc", value: "pdc" },
    { label: "Hợp đồng thuê", value: "hd" },
    { label: "Yêu cầu trả phòng", value: "ptp" },
  ],
  "Kế toán": [
    { label: "Duyệt tiền cọc", value: "duyet_coc" },
    { label: "Hợp đồng & Phiếu thu", value: "hd_pt" },
    { label: "Đối soát trả phòng", value: "doi_soat" },
    { label: "Báo cáo hủy lập HĐ", value: "huy_hop_dong" },
  ],
  "Quản lý": [
    { label: "Duyệt cọc banking", value: "banking" },
    { label: "Ghi nhận trả phòng", value: "tp" },
    { label: "Biên bản bàn giao", value: "bbg" },
    { label: "Biên bản trả phòng", value: "bb_tra_phong" },
    { label: "Trạng thái phòng/giường", value: "phong" },
  ],
  "Quản trị hệ thống": [
    { label: "Quản trị người dùng", value: "admin_users" },
    { label: "Quản trị phòng", value: "admin_rooms" },
    { label: "Quản trị giường", value: "admin_beds" },
    { label: "Quản trị tài sản", value: "admin_assets" },
    { label: "Quản trị dịch vụ", value: "admin_services" },
    { label: "Danh mục Nội quy", value: "admin_rules" },
    { label: "Điều kiện thuê", value: "admin_rental_conditions" },
  ],
};

export function ContractSidebar({
  currentUser,
  onLogout,
  role,
  activeTab,
  onSelectTab,
}: {
  currentUser: UserAccount;
  onLogout: () => void;
  role: Role;
  activeTab: string;
  onSelectTab: (tab: string) => void;
}) {
  const tabs = ROLE_TABS[role] || [];
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <aside className="border-r border-[#d8ded4] bg-[#fbfcf8] px-5 py-6 flex flex-col justify-between h-screen sticky top-0 overflow-y-auto">
      <div>
        <div className="border-b border-[#d8ded4] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#61705b]">
            Homestay Dorm
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Nghiệp vụ homestay</h1>
        </div>

        <div className="mt-6 space-y-2">
          {tabs.map((item) => (
            <button
              className={`w-full border px-4 py-3 text-left transition ${
                activeTab === item.value ||
                (item.value === "admin_users" && ["admin_user_form", "admin_change_password_form"].includes(activeTab)) ||
                (item.value === "admin_rooms" && ["admin_room_details", "admin_room_form", "admin_asset_form"].includes(activeTab)) ||
                (item.value === "admin_beds" && activeTab === "admin_bed_form") ||
                (item.value === "admin_services" && activeTab === "admin_service_form") ||
                (item.value === "admin_rules" && activeTab === "admin_rule_form") ||
                (item.value === "admin_rental_conditions" && activeTab === "admin_rental_condition_form")
                  ? "border-[#172018] bg-[#172018] text-white"
                  : "border-transparent text-[#42503d] hover:border-[#c9d1c3] hover:bg-white"
              }`}
              key={item.value}
              onClick={() => onSelectTab(item.value)}
            >
              <span className="block text-sm font-semibold">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 border-t border-[#d8ded4] pt-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#172018] flex items-center justify-center font-bold text-white text-base shrink-0">
            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="flex-grow min-w-0">
            <p className="text-sm font-bold text-[#172018] leading-tight truncate">{currentUser.name}</p>
            <p className="text-xs text-[#61705b] mt-0.5">{currentUser.title}</p>
          </div>
        </div>
        <button
          onClick={() => setShowConfirm(true)}
          type="button"
          className="w-full text-center text-sm font-bold text-red-600 hover:text-red-700 transition px-2.5 py-2.5 rounded bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
        >
          Đăng xuất
        </button>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-lg shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-neutral-900">Xác nhận đăng xuất</h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Bạn có chắc chắn muốn đăng xuất khỏi hệ thống Homestay Dorm không?
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                className="flex-1 py-2 px-4 rounded border border-neutral-300 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition cursor-pointer"
                onClick={() => setShowConfirm(false)}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                className="flex-1 py-2 px-4 rounded bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition cursor-pointer"
                onClick={onLogout}
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
