import { requestContracts, requestJson } from "./request";

export async function fetchRooms() {
  return requestContracts("/rooms", {
    cache: "no-store",
  });
}

export async function updateRoomMaintenance(maPhong: string, data: unknown) {
  return requestJson(`/rooms/${maPhong}/status`, "POST", data);
}

export async function createAdminRoom(data: unknown) {
  return requestJson("/admin/rooms", "POST", data);
}

export async function updateAdminRoom(maPhong: string, data: unknown) {
  return requestJson(`/admin/rooms/${maPhong}`, "POST", data);
}

export async function deleteAdminRoom(maPhong: string) {
  return requestContracts(`/admin/rooms/${maPhong}`, {
    method: "DELETE",
  });
}

export async function createAdminBed(data: unknown) {
  return requestJson("/admin/beds", "POST", data);
}

export async function updateAdminBed(
  maPhong: string,
  sttGiuong: number,
  data: unknown,
) {
  return requestJson(`/admin/beds/${maPhong}/${sttGiuong}`, "POST", data);
}

export async function deleteAdminBed(maPhong: string, sttGiuong: number) {
  return requestContracts(`/admin/beds/${maPhong}/${sttGiuong}`, {
    method: "DELETE",
  });
}
