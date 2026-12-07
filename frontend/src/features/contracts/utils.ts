import { contracts, userAccounts } from "./data";
import type { ContractStatus, Role, RoleSlug, UserAccount } from "./types";

export const roleBySlug: Record<RoleSlug, Role> = {
  sale: "Sale",
  accounting: "Kế toán",
  management: "Quản lý",
  admin: "Quản trị hệ thống",
};

export const statusTone: Record<ContractStatus, string> = {
  "Chờ thanh toán kỳ đầu": "border-amber-300 bg-amber-50 text-amber-800",
  "Chờ bàn giao": "border-sky-300 bg-sky-50 text-sky-800",
  "Đang hoạt động": "border-emerald-300 bg-emerald-50 text-emerald-800",
  "Đã thanh lý": "border-zinc-300 bg-zinc-100 text-zinc-700",
};

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDisplayDate(dateVal: any) {
  if (!dateVal) return "Chưa rõ";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString("vi-VN");
  } catch {
    return String(dateVal);
  }
}

export function formatDisplayDateTime(dateVal: any) {
  if (!dateVal) return "Chưa rõ";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleString("vi-VN");
  } catch {
    return String(dateVal);
  }
}

export function stepIndex(status: ContractStatus) {
  if (status === "Chờ thanh toán kỳ đầu") return 1;
  if (status === "Chờ bàn giao") return 2;
  if (status === "Đang hoạt động") return 4;
  return 4;
}

export function getRoleContracts(role: Role, source: typeof contracts = contracts) {
  if (role === "Sale") {
    return source.filter((contract) =>
      ["Chờ thanh toán kỳ đầu", "Đang hoạt động"].includes(contract.status),
    );
  }

  if (role === "Kế toán") {
    return source.filter(
      (contract) =>
        contract.status === "Chờ thanh toán kỳ đầu" ||
        contract.firstPayment === "Chưa thanh toán",
    );
  }

  return source.filter((contract) =>
    ["Chờ bàn giao", "Đang hoạt động"].includes(contract.status),
  );
}

export function getRoleMenu(role: Role) {
  if (role === "Sale") {
    return ["Hợp đồng thuê", "Lập hợp đồng", "Người thuê đi kèm", "Lịch sử"];
  }

  if (role === "Kế toán") {
    return ["Phiếu thu kỳ đầu", "Chờ thanh toán", "Đã thanh toán", "Lịch sử"];
  }

  return ["Biên bản bàn giao", "Chờ bàn giao", "Đã bàn giao", "Phòng/Giường"];
}

export function getAccountByRole(role: Role): UserAccount {
  return userAccounts.find((account) => account.role === role) ?? userAccounts[0];
}
