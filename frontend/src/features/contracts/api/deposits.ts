import { requestContracts, requestJson } from "./request";

export async function fetchDeposits() {
  return requestContracts("/deposits", {
    cache: "no-store",
  });
}

export async function createDeposit(data: unknown) {
  return requestJson("/deposits", "POST", data);
}

export async function updateDeposit(maPhieuDC: string, data: unknown) {
  return requestJson(`/deposits/${maPhieuDC}`, "PUT", data);
}

export async function processDepositAmount(
  maPhieuDC: string,
  data: unknown = {},
) {
  return requestJson(`/deposits/${maPhieuDC}/amount`, "POST", data);
}

export async function payDeposit(maPhieuDC: string, data: unknown) {
  return requestJson(`/deposits/${maPhieuDC}/pay`, "POST", data);
}

export async function approveDepositBanking(maPhieuDC: string) {
  return requestContracts(`/deposits/${maPhieuDC}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
}

export async function rejectDepositBanking(
  maPhieuDC: string,
  data: unknown = {},
) {
  return requestJson(`/deposits/${maPhieuDC}/reject`, "POST", data);
}

export async function updateDepositBill(maPhieuDC: string, anhBill: string) {
  return requestJson(`/deposits/${maPhieuDC}/bill`, "PATCH", { anhBill });
}

export async function uploadBillFile(file: File, bucket?: string) {
  const formData = new FormData();
  formData.append("file", file);

  const url = bucket
    ? `/upload?bucket=${encodeURIComponent(bucket)}`
    : `/upload`;

  return requestContracts(url, {
    method: "POST",
    body: formData,
  });
}

export async function cancelDeposit(maPhieuDC: string, data: unknown = {}) {
  return requestJson(`/deposits/${maPhieuDC}/cancel`, "POST", data);
}

export async function createRefundReport(maPhieuDC: string, data: unknown) {
  return requestJson(`/deposits/${maPhieuDC}/refund`, "POST", data);
}

export async function fetchRefundReports() {
  return requestContracts("/refund-reports", {
    cache: "no-store",
  });
}
