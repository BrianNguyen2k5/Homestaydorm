export type Role = "Sale" | "Kế toán" | "Quản lý" | "Quản trị hệ thống";

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
};
