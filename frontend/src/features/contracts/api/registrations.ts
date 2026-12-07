import { requestContracts, requestJson } from "./request";

export async function fetchRegistrations() {
  return requestContracts("/registrations");
}

export async function createRegistration(data: unknown) {
  return requestJson("/registrations", "POST", data);
}

export async function updateRegistrationStatus(
  maPhieuDK: string,
  data: unknown,
) {
  return requestJson(`/registrations/${maPhieuDK}/status`, "POST", data);
}

export async function updateRegistration(maPhieuDK: string, data: unknown) {
  return requestJson(`/registrations/${maPhieuDK}`, "PUT", data);
}
