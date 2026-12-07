const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

// 1. Contracts
export async function fetchContracts() {
  const response = await fetch(`${API_BASE_URL}/contracts`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await extractError(response));
  const payload = await response.json();
  return (payload.data || []).map(normalizeContract);
}

export async function createContract(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function lookupCustomer(identity: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/lookup/customer?identity=${encodeURIComponent(identity)}`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 2. Registrations
export async function fetchRegistrations() {
  const response = await fetch(`${API_BASE_URL}/contracts/registrations`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createRegistration(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/registrations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateRegistrationStatus(maPhieuDK: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/registrations/${maPhieuDK}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateRegistration(maPhieuDK: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/registrations/${maPhieuDK}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 3. Schedules
export async function fetchSchedules() {
  const response = await fetch(`${API_BASE_URL}/contracts/schedules`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createSchedule(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/schedules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateScheduleStatus(maLich: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/schedules/${maLich}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 4. Deposits
export async function fetchDeposits() {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createDeposit(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateDeposit(maPhieuDC: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function processDepositAmount(maPhieuDC: string, data: any = {}) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/amount`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function payDeposit(maPhieuDC: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function approveDepositBanking(maPhieuDC: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function rejectDepositBanking(maPhieuDC: string, data: any = {}) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateDepositBill(maPhieuDC: string, anhBill: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/bill`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ anhBill }),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function uploadBillFile(file: File, bucket?: string) {
  const formData = new FormData();
  formData.append("file", file);
  
  const url = bucket 
    ? `${API_BASE_URL}/contracts/upload?bucket=${encodeURIComponent(bucket)}`
    : `${API_BASE_URL}/contracts/upload`;

  const response = await fetch(url, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function cancelDeposit(maPhieuDC: string, data: any = {}) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createRefundReport(maPhieuDC: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/deposits/${maPhieuDC}/refund`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function fetchRefundReports() {
  const response = await fetch(`${API_BASE_URL}/contracts/refund-reports`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 5. Checkouts
export async function fetchCheckoutRequests() {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createCheckoutRequest(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function cancelCheckoutRequest(maPhieuTP: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout/${maPhieuTP}/cancel`, {
    method: "POST",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function recordCheckoutAssets(maPhieuTP: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout/${maPhieuTP}/assets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createCheckoutDiscrepancy(maPhieuTP: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout/${maPhieuTP}/discrepancy`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function confirmCheckoutDiscrepancy(maPhieuTP: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout/${maPhieuTP}/confirm-discrepancy`, {
    method: "POST",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function payCheckoutSettlement(maPhieuTP: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout/${maPhieuTP}/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function closeCheckoutRequest(maPhieuTP: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/checkout/${maPhieuTP}/close`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 6. Receipts
export async function fetchReceipts(maHopDong: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/${maHopDong}/receipts`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createInitialReceipt(contractId: string, data: any = {}) {
  const response = await fetch(
    `${API_BASE_URL}/contracts/${contractId}/initial-receipt`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountantId: data.accountantId || "ND_002",
        confirmPayment: data.confirmPayment ?? false,
        paymentMethod: data.paymentMethod ?? "Tiền mặt",
        total: data.total,
        startDate: data.startDate,
        endDate: data.endDate
      }),
    },
  );
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function confirmReceipt(contractId: string, sttKyThu: number, data: any = {}) {
  const response = await fetch(
    `${API_BASE_URL}/contracts/${contractId}/receipts/${sttKyThu}/confirm`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentMethod: data.paymentMethod ?? "Tiền mặt",
        customerPaymentDate: data.customerPaymentDate
      }),
    },
  );
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createMonthlyReceipt(contractId: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/${contractId}/receipts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteReceipt(contractId: string, sttKyThu: number) {
  const response = await fetch(`${API_BASE_URL}/contracts/${contractId}/receipts/${sttKyThu}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function completeHandover(contractId: string, data: any = {}) {
  const response = await fetch(`${API_BASE_URL}/contracts/${contractId}/handover`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      managerId: data.managerId || "ND_003",
      areaCondition: data.areaCondition ?? "Phòng sạch, đủ điều kiện bàn giao.",
      assetCondition: data.assetCondition ?? "Tài sản đủ và hoạt động bình thường.",
      keys: Number(data.keys ?? 1),
      cards: Number(data.cards ?? 1),
      note: data.note ?? "Bàn giao theo đúng quy trình nhận phòng.",
      handoverDate: data.handoverDate || null,
    }),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateHandover(contractId: string, data: any = {}) {
  const response = await fetch(`${API_BASE_URL}/contracts/${contractId}/handover`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      areaCondition: data.areaCondition,
      assetCondition: data.assetCondition,
      keys: Number(data.keys ?? 1),
      cards: Number(data.cards ?? 1),
      note: data.note,
      handoverDate: data.handoverDate || null,
    }),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 7. Rooms
export async function fetchRooms() {
  const response = await fetch(`${API_BASE_URL}/contracts/rooms`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateRoomMaintenance(maPhong: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/rooms/${maPhong}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 8. Admin: Users
export async function fetchAdminUsers() {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/users`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createAdminUser(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateAdminUser(maNd: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/users/${maNd}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteAdminUser(maNd: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/users/${maNd}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 9. Admin: Rooms & Beds
export async function createAdminRoom(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rooms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateAdminRoom(maPhong: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rooms/${maPhong}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteAdminRoom(maPhong: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rooms/${maPhong}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createAdminBed(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/beds`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateAdminBed(maPhong: string, sttGiuong: number, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/beds/${maPhong}/${sttGiuong}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteAdminBed(maPhong: string, sttGiuong: number) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/beds/${maPhong}/${sttGiuong}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 10. Admin: Assets
export async function fetchAdminAssets() {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/assets`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createAdminAsset(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/assets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateAdminAsset(maTaiSan: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/assets/${maTaiSan}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteAdminAsset(maTaiSan: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/assets/${maTaiSan}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function assignAdminAsset(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/assets/assign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function unassignAdminAsset(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/assets/unassign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateRoomAssetStatus(maPhong: string, maTaiSan: string, sttTaiSan: number, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rooms/${maPhong}/assets/${maTaiSan}/${sttTaiSan}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 11. Admin: Services
export async function fetchAdminServices() {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/services`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createAdminService(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/services`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateAdminService(maDv: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/services/${maDv}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteAdminService(maDv: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/services/${maDv}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// 12. Admin: Rules & Conditions
export async function fetchAdminRules() {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rules`);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function createAdminRule(data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function updateAdminRule(type: string, code: string, data: any) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rules/${encodeURIComponent(type)}/${encodeURIComponent(code)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export async function deleteAdminRule(type: string, code: string) {
  const response = await fetch(`${API_BASE_URL}/contracts/admin/rules/${encodeURIComponent(type)}/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

// Helper to extract errors
async function extractError(response: Response) {
  try {
    const payload = await response.json();
    const message = payload.message;
    if (Array.isArray(message)) return message.join(", ");
    if (message) return message;
  } catch {
    return response.statusText;
  }
  return response.statusText;
}

function normalizeContract(contract: any) {
  const members = Array.isArray(contract?.members)
    ? contract.members
    : Array.isArray(contract?.danhSachNguoiThue)
      ? contract.danhSachNguoiThue
      : [];

  return {
    ...contract,
    members,
    danhSachNguoiThue: contract?.danhSachNguoiThue ?? members,
    soLuongNguoi:
      Number.isFinite(Number(contract?.soLuongNguoi))
        ? Number(contract.soLuongNguoi)
        : Math.max(members.length + 1, 1),
  };
}
