import { requestContracts, requestJson } from "./request";

export async function fetchCheckoutRequests() {
  return requestContracts("/checkout", {
    cache: "no-store",
  });
}

export async function createCheckoutRequest(data: unknown) {
  return requestJson("/checkout", "POST", data);
}

export async function cancelCheckoutRequest(maPhieuTP: string) {
  return requestContracts(`/checkout/${maPhieuTP}/cancel`, {
    method: "POST",
  });
}

export async function recordCheckoutAssets(maPhieuTP: string, data: unknown) {
  return requestJson(`/checkout/${maPhieuTP}/assets`, "POST", data);
}

export async function createCheckoutDiscrepancy(
  maPhieuTP: string,
  data: unknown,
) {
  return requestJson(`/checkout/${maPhieuTP}/discrepancy`, "POST", data);
}

export async function confirmCheckoutDiscrepancy(maPhieuTP: string) {
  return requestContracts(`/checkout/${maPhieuTP}/confirm-discrepancy`, {
    method: "POST",
  });
}

export async function payCheckoutSettlement(maPhieuTP: string, data: unknown) {
  return requestJson(`/checkout/${maPhieuTP}/pay`, "POST", data);
}

export async function closeCheckoutRequest(maPhieuTP: string, data: unknown) {
  return requestJson(`/checkout/${maPhieuTP}/close`, "POST", data);
}
