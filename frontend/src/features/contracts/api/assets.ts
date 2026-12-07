import { requestContracts, requestJson } from "./request";

export async function fetchAdminAssets() {
  return requestContracts("/admin/assets");
}

export async function createAdminAsset(data: unknown) {
  return requestJson("/admin/assets", "POST", data);
}

export async function updateAdminAsset(maTaiSan: string, data: unknown) {
  return requestJson(`/admin/assets/${maTaiSan}`, "POST", data);
}

export async function deleteAdminAsset(maTaiSan: string) {
  return requestContracts(`/admin/assets/${maTaiSan}`, {
    method: "DELETE",
  });
}

export async function assignAdminAsset(data: unknown) {
  return requestJson("/admin/assets/assign", "POST", data);
}

export async function unassignAdminAsset(data: unknown) {
  return requestJson("/admin/assets/unassign", "POST", data);
}

export async function updateRoomAssetStatus(
  maPhong: string,
  maTaiSan: string,
  sttTaiSan: number,
  data: unknown,
) {
  return requestJson(
    `/admin/rooms/${maPhong}/assets/${maTaiSan}/${sttTaiSan}/status`,
    "POST",
    data,
  );
}
