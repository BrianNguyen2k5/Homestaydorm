import { uploadBillFile } from "../../api";
import { getErrorMessage } from "../../utils";

const fallbackBuckets = ["banking_bills", "banking-bills", "bills", "images"];

export async function uploadPaymentEvidence(
  file: File,
  { includeLegacyDepositBucket = false } = {},
): Promise<string> {
  const buckets = [
    "minh_chung_thanh_toan",
    ...(includeLegacyDepositBucket ? ["minh_chung_thanh _toan"] : []),
    ...fallbackBuckets,
  ];
  let lastError = "";

  for (const bucket of buckets) {
    try {
      const result = await uploadBillFile(file, bucket);
      const path = result?.filePath || result?.publicUrl;
      if (path) return path;
    } catch (error) {
      lastError = getErrorMessage(error, String(error));
    }
  }

  throw new Error(lastError);
}
