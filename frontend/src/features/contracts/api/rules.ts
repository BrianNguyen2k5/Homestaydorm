import { requestContracts, requestJson } from "./request";

export async function fetchAdminRules() {
  return requestContracts("/admin/rules");
}

export async function createAdminRule(data: unknown) {
  return requestJson("/admin/rules", "POST", data);
}

export async function updateAdminRule(
  type: string,
  code: string,
  data: unknown,
) {
  return requestJson(
    `/admin/rules/${encodeURIComponent(type)}/${encodeURIComponent(code)}`,
    "POST",
    data,
  );
}

export async function deleteAdminRule(type: string, code: string) {
  return requestContracts(
    `/admin/rules/${encodeURIComponent(type)}/${encodeURIComponent(code)}`,
    {
      method: "DELETE",
    },
  );
}
