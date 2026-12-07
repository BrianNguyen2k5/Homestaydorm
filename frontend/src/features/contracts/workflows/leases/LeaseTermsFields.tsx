import { DateCalendarField } from "@/features/contracts/components/shared/DateCalendarField";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<WorkspaceModel, "formData" | "setFormData" | "tenantMembers">;
};

export function LeaseTermsFields({
  model: { formData, setFormData, tenantMembers },
}: Props) {
  return (
    <section className="rounded border border-neutral-200 bg-white p-5 space-y-4">
      <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
        Thông tin hợp đồng
      </h4>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Tiền thuê / tháng
          </label>
          <input
            type="number"
            className="h-14 w-full rounded-lg border border-neutral-400 bg-white px-4 text-base font-medium text-neutral-900 shadow-sm"
            value={formData.rent || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                rent: Number(e.target.value),
              })
            }
            placeholder="Ví dụ: 2500000"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Số người ở
          </label>
          <input
            type="number"
            min={1}
            className="h-14 w-full rounded-lg border border-neutral-400 bg-white px-4 text-base font-medium text-neutral-900 shadow-sm focus:outline-none"
            value={
              formData.tenantCount !== undefined
                ? formData.tenantCount
                : Math.max(1, tenantMembers.length + 1)
            }
            onChange={(e) => {
              const val = Math.max(1, parseInt(e.target.value) || 1);
              setFormData({ ...formData, tenantCount: val });
            }}
          />
        </div>
        <div>
          <DateCalendarField
            label="Ngày dọn vào ở (Bắt đầu HĐ)"
            value={formData.startDate || ""}
            onChange={(nextValue) =>
              setFormData({ ...formData, startDate: nextValue })
            }
          />
        </div>
        <div>
          <DateCalendarField
            label="Ngày kết thúc hợp đồng"
            value={formData.endDate || ""}
            onChange={(nextValue) =>
              setFormData({ ...formData, endDate: nextValue })
            }
            readOnly={true}
          />
        </div>
      </div>
    </section>
  );
}
