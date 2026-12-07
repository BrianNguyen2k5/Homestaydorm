type DateValue = Date | string | number | null | undefined;

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDisplayDate(dateVal: DateValue) {
  if (!dateVal) return "Chưa rõ";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString("vi-VN");
  } catch {
    return String(dateVal);
  }
}

export function formatDisplayDateTime(dateVal: DateValue) {
  if (!dateVal) return "Chưa rõ";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleString("vi-VN");
  } catch {
    return String(dateVal);
  }
}
