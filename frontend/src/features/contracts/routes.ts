import type { Role } from "./types";

const sections = {
  pdk: { slug: "registrations", label: "Lập phiếu đăng ký" },
  lxp: { slug: "viewing-schedules", label: "Lịch xem phòng" },
  pdc: { slug: "deposits", label: "Phiếu đặt cọc" },
  hd: { slug: "contracts", label: "Hợp đồng thuê" },
  ptp: { slug: "checkout-requests", label: "Yêu cầu trả phòng" },
  duyet_coc: { slug: "deposit-review", label: "Duyệt tiền cọc" },
  hd_pt: { slug: "receipts", label: "Hợp đồng & Phiếu thu" },
  doi_soat: { slug: "checkout-settlements", label: "Đối soát trả phòng" },
  huy_hop_dong: { slug: "refund-reports", label: "Báo cáo hủy lập HĐ" },
  banking: { slug: "banking-review", label: "Duyệt cọc banking" },
  tp: { slug: "checkout-inspections", label: "Ghi nhận trả phòng" },
  bbg: { slug: "handovers", label: "Biên bản bàn giao" },
  bb_tra_phong: { slug: "checkout-protocols", label: "Biên bản trả phòng" },
  phong: { slug: "room-status", label: "Trạng thái phòng/giường" },
  admin_users: { slug: "admin-users", label: "Quản trị người dùng" },
  admin_rooms: { slug: "admin-rooms", label: "Quản trị phòng" },
  admin_beds: { slug: "admin-beds", label: "Quản trị giường" },
  admin_assets: { slug: "admin-assets", label: "Quản trị tài sản" },
  admin_services: { slug: "admin-services", label: "Quản trị dịch vụ" },
  admin_rules: { slug: "admin-rules", label: "Danh mục Nội quy" },
  admin_rental_conditions: {
    slug: "admin-rental-conditions",
    label: "Điều kiện thuê",
  },
} as const;

export type WorkspaceSection = keyof typeof sections;

const sectionsByRole: Record<
  Role,
  readonly [WorkspaceSection, ...WorkspaceSection[]]
> = {
  Sale: ["pdk", "lxp", "phong", "pdc", "hd", "ptp"],
  "Kế toán": ["duyet_coc", "hd_pt", "doi_soat", "huy_hop_dong"],
  "Quản lý": ["banking", "tp", "bbg", "bb_tra_phong", "phong"],
  "Quản trị hệ thống": [
    "admin_users",
    "admin_rooms",
    "admin_beds",
    "admin_assets",
    "admin_services",
    "admin_rules",
    "admin_rental_conditions",
  ],
};

export const workspaceSections = Object.keys(sections) as WorkspaceSection[];

export function getSectionSlug(section: WorkspaceSection) {
  return sections[section].slug;
}

export function getSectionForSlug(slug: string) {
  return workspaceSections.find((section) => getSectionSlug(section) === slug);
}

export function getSectionPath(section: WorkspaceSection) {
  return `/operations/${getSectionSlug(section)}`;
}

export function getRoleSections(role: Role) {
  return sectionsByRole[role].map((section) => ({
    id: section,
    label: sections[section].label,
    href: getSectionPath(section),
  }));
}

export function canAccessSection(role: Role, section: WorkspaceSection) {
  return sectionsByRole[role].includes(section);
}

export function isWorkspaceSection(view: string): view is WorkspaceSection {
  return Object.hasOwn(sections, view);
}

export function getWorkspaceEntry(role: Role, next?: string | null) {
  const requested = sectionsByRole[role].find(
    (section) => getSectionPath(section) === next,
  );
  return getSectionPath(requested ?? sectionsByRole[role][0]);
}
