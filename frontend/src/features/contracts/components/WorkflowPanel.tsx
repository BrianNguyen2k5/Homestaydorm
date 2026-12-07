import { workflow } from "../data";
import type { Contract } from "../types";
import { stepIndex } from "../utils";

export function WorkflowPanel({ contract }: { contract: Contract }) {
  return (
    <section className="border border-[#d8ded4] bg-white p-5">
      <h3 className="text-base font-semibold">Tiến trình xử lý</h3>
      <div className="mt-5 space-y-4">
        {workflow.map((step, index) => {
          const completed = index + 1 <= stepIndex(contract.status);

          return (
            <div className="flex gap-3" key={step}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center border text-sm font-bold ${
                  completed
                    ? "border-[#244b2a] bg-[#244b2a] text-white"
                    : "border-[#cbd4c6] bg-[#f5f7f4] text-[#61705b]"
                }`}
              >
                {index + 1}
              </span>
              <div>
                <p className="font-semibold">{step}</p>
                <p className="text-sm text-[#61705b]">
                  {index === 1
                    ? contract.firstPayment
                    : index === 2
                      ? contract.handover
                      : completed
                        ? "Đã đủ điều kiện"
                        : "Chưa đến bước"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
