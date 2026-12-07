import type { Contract } from "../types";
import { formatCurrency } from "../utils";
import { Info } from "./Info";

export function ContractDetail({ contract }: { contract: Contract }) {
  return (
    <section className="border border-[#d8ded4] bg-white">
      <div className="border-b border-[#d8ded4] bg-[#fbfcf8] px-5 py-4">
        <p className="text-sm font-semibold text-[#61705b]">Chi tiết hợp đồng</p>
        <h3 className="mt-1 text-xl font-semibold">
          {contract.id} - {contract.customer}
        </h3>
      </div>
      <div className="grid gap-4 p-5 text-sm sm:grid-cols-2">
        <Info label="CCCD" value={contract.cccd} />
        <Info label="Số điện thoại" value={contract.phone} />
        <Info label="Phòng/Giường" value={contract.room} />
        <Info label="Nhân sự phụ trách" value={contract.owner} />
        <Info label="Ngày bắt đầu" value={contract.startDate} />
        <Info label="Ngày kết thúc" value={contract.endDate} />
        <Info label="Tiền thuê tháng" value={formatCurrency(contract.monthlyRent)} />
        <Info label="Tiền kỳ đầu" value={formatCurrency(contract.initialFee)} />
        <Info label="Người thuê" value={contract.members.join(", ")} />
        <Info label="Ghi chú" value={contract.note} />
      </div>
    </section>
  );
}
