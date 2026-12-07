import { addMonths } from "date-fns";
import { parseDateValue } from "../../components/shared/date-values";

export function suggestCheckoutRefundRate({
  ngayBD,
  ngayKT,
  ngay_dk_tra,
  ngay_tra_thuc_te,
}: {
  ngayBD?: string | null;
  ngayKT?: string | null;
  ngay_dk_tra?: string | null;
  ngay_tra_thuc_te?: string | null;
}) {
  const start = parseDateValue(ngayBD?.slice(0, 10) ?? "");
  const end = parseDateValue(ngayKT?.slice(0, 10) ?? "");
  const checkout = parseDateValue(
    (ngay_tra_thuc_te || ngay_dk_tra)?.slice(0, 10) ?? "",
  );
  if (!start || !end || !checkout || end <= start || checkout < start)
    return "";
  if (checkout >= end) return "100";

  const sixMonths = addMonths(start, 6);
  if (checkout < sixMonths) return "50";
  if (checkout > sixMonths) return "70";
  return "";
}
