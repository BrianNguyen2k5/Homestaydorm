import { requestContracts, requestJson } from "./request";

export async function fetchContracts() {
  const payload = await requestContracts("", {
    cache: "no-store",
  });
  return (payload.data || []).map(normalizeContract);
}

export async function createContract(data: unknown) {
  return requestJson("", "POST", data);
}

export async function lookupCustomer(identity: string) {
  return requestContracts(
    `/lookup/customer?identity=${encodeURIComponent(identity)}`,
  );
}

export async function fetchReceipts(maHopDong: string) {
  return requestContracts(`/${maHopDong}/receipts`);
}

export async function createInitialReceipt(
  contractId: string,
  data: Record<string, unknown> = {},
) {
  return requestJson(`/${contractId}/initial-receipt`, "POST", {
    accountantId: data.accountantId || "ND_002",
    confirmPayment: data.confirmPayment ?? false,
    paymentMethod: data.paymentMethod ?? "Tiền mặt",
    total: data.total,
    startDate: data.startDate,
    endDate: data.endDate,
  });
}

export async function confirmReceipt(
  contractId: string,
  sttKyThu: number,
  data: Record<string, unknown> = {},
) {
  return requestJson(`/${contractId}/receipts/${sttKyThu}/confirm`, "POST", {
    paymentMethod: data.paymentMethod ?? "Tiền mặt",
    customerPaymentDate: data.customerPaymentDate,
  });
}

export async function createMonthlyReceipt(contractId: string, data: unknown) {
  return requestJson(`/${contractId}/receipts`, "POST", data);
}

export async function deleteReceipt(contractId: string, sttKyThu: number) {
  return requestContracts(`/${contractId}/receipts/${sttKyThu}`, {
    method: "DELETE",
  });
}

export async function completeHandover(
  contractId: string,
  data: Record<string, unknown> = {},
) {
  return requestJson(`/${contractId}/handover`, "POST", {
    managerId: data.managerId || "ND_003",
    areaCondition: data.areaCondition ?? "Phòng sạch, đủ điều kiện bàn giao.",
    assetCondition:
      data.assetCondition ?? "Tài sản đủ và hoạt động bình thường.",
    keys: Number(data.keys ?? 1),
    cards: Number(data.cards ?? 1),
    note: data.note ?? "Bàn giao theo đúng quy trình nhận phòng.",
    handoverDate: data.handoverDate || null,
  });
}

export async function updateHandover(
  contractId: string,
  data: Record<string, unknown> = {},
) {
  return requestJson(`/${contractId}/handover`, "PUT", {
    areaCondition: data.areaCondition,
    assetCondition: data.assetCondition,
    keys: Number(data.keys ?? 1),
    cards: Number(data.cards ?? 1),
    note: data.note,
    handoverDate: data.handoverDate || null,
  });
}

function normalizeContract(contract: Record<string, unknown> | null) {
  const tenantCount = Number(contract?.soLuongNguoi);
  const members = Array.isArray(contract?.members)
    ? contract.members
    : Array.isArray(contract?.danhSachNguoiThue)
      ? contract.danhSachNguoiThue
      : [];

  return {
    ...contract,
    members,
    danhSachNguoiThue: contract?.danhSachNguoiThue ?? members,
    soLuongNguoi: Number.isFinite(tenantCount)
      ? tenantCount
      : Math.max(members.length + 1, 1),
  };
}
