import type { Contract, Role } from "../types";
import { Metric } from "./Metric";

export function RoleMetrics({
  allContracts,
  role,
  roleContracts,
}: {
  allContracts: Contract[];
  role: Role;
  roleContracts: Contract[];
}) {
  const metricLabels =
    role === "Sale"
      ? ["Hợp đồng cần theo dõi", "Thuê nhóm", "Đang hoạt động"]
      : role === "Kế toán"
        ? ["Chờ thu kỳ đầu", "Đã thanh toán", "Không nhập điện nước"]
        : ["Chờ bàn giao", "Đã bàn giao", "Đang hoạt động"];

  const metricValues =
    role === "Sale"
      ? [
          roleContracts.length,
          roleContracts.filter((contract) => contract.members.length > 1)
            .length,
          allContracts.filter((contract) => contract.status === "Đang hoạt động")
            .length,
        ]
      : role === "Kế toán"
        ? [
            roleContracts.filter(
              (contract) => contract.firstPayment === "Chưa thanh toán",
            ).length,
            allContracts.filter(
              (contract) => contract.firstPayment === "Đã thanh toán",
            ).length,
            roleContracts.length,
          ]
        : [
            roleContracts.filter(
              (contract) => contract.status === "Chờ bàn giao",
            ).length,
            allContracts.filter((contract) => contract.handover === "Đã hoàn thành")
              .length,
            allContracts.filter((contract) => contract.status === "Đang hoạt động")
              .length,
          ];

  return (
    <section className="grid gap-3 py-5 md:grid-cols-3">
      {metricLabels.map((label, index) => (
        <Metric key={label} label={label} value={metricValues[index]} />
      ))}
    </section>
  );
}
