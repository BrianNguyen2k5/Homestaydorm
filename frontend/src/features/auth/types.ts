export type AuthRole =
  | "sale"
  | "accounting"
  | "management"
  | "staff"
  | "customer";

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  cccd?: string | null;
  gender?: string | null;
  birthDate?: string | null;
  role: AuthRole;
  status: string;
  dashboardPath: string;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
  dashboardPath: string;
};

export type AuthPayload = {
  fullName?: string;
  email: string;
  password: string;
  phone?: string;
  cccd?: string;
  gender?: string;
  birthDate?: string;
  role?: AuthRole;
};
