import { requestContracts, requestJson } from "./request";

export async function fetchAdminUsers() {
  return requestContracts("/admin/users");
}

export async function createAdminUser(data: unknown) {
  return requestJson("/admin/users", "POST", data);
}

export async function updateAdminUser(maNd: string, data: unknown) {
  return requestJson(`/admin/users/${maNd}`, "POST", data);
}

export async function deleteAdminUser(maNd: string) {
  return requestContracts(`/admin/users/${maNd}`, {
    method: "DELETE",
  });
}
