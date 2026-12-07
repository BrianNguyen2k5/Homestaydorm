import { format, parse } from "date-fns";

export function toInputDateString(
  dateVal: string | number | Date | null | undefined,
) {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const date = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${date}`;
  } catch {
    return "";
  }
}

export const parseDateValue = (value: string) => {
  const normalized = String(value || "").trim();
  if (!normalized) return null;

  const formats = ["yyyy-MM-dd", "dd/MM/yyyy", "dd-MM-yyyy"];
  for (const dateFormat of formats) {
    const parsedDate = parse(normalized, dateFormat, new Date());
    if (!Number.isNaN(parsedDate.getTime())) {
      return parsedDate;
    }
  }

  const fallback = new Date(normalized);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
};

export const formatDateValue = (value: Date | null) => {
  if (!value) return "";
  return format(value, "yyyy-MM-dd");
};
