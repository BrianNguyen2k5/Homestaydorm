export type ContractStatus =
  | "Chờ thanh toán kỳ đầu"
  | "Chờ bàn giao"
  | "Đang hoạt động"
  | "Đã thanh lý";

export type Role = "Sale" | "Kế toán" | "Quản lý" | "Quản trị hệ thống";

export type RoleSlug = "sale" | "accounting" | "management" | "admin";

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
};

export type Contract = {
  id: string;
  customer: string;
  cccd: string;
  phone: string;
  room: string;
  members: string[];
  monthlyRent: number;
  initialFee: number;
  startDate: string;
  endDate: string;
  term: string;
  status: ContractStatus;
  owner: string;
  firstPayment: "Chưa thanh toán" | "Đã thanh toán";
  handover: "Chưa lập" | "Đã hoàn thành";
  keys: number;
  cards: number;
  note: string;
};
