import { requestContracts, requestJson } from "./request";

export async function fetchAdminServices() {
  return requestContracts("/admin/services");
}

export async function createAdminService(data: unknown) {
  return requestJson("/admin/services", "POST", data);
}

export async function updateAdminService(maDv: string, data: unknown) {
  return requestJson(`/admin/services/${maDv}`, "POST", data);
}

export async function deleteAdminService(maDv: string) {
  return requestContracts(`/admin/services/${maDv}`, {
    method: "DELETE",
  });
}
