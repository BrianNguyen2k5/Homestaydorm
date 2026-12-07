import { DateCalendarField } from "@/features/contracts/components/shared/DateCalendarField";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "addTenantMember"
    | "removeTenantMember"
    | "tenantMembers"
    | "updateTenantMember"
  >;
};

export function LeaseTenantFields({
  model: {
    addTenantMember,
    removeTenantMember,
    tenantMembers,
    updateTenantMember,
  },
}: Props) {
  return (
    <section className="rounded border border-neutral-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
            Thành viên ở cùng
          </h4>
          <p className="mt-1 text-sm text-neutral-500">
            Mỗi thành viên nhập thành một nhóm trường riêng.
          </p>
        </div>
        <button
          className="border border-neutral-300 px-3 py-2 text-sm font-semibold hover:bg-neutral-50"
          onClick={addTenantMember}
          type="button"
        >
          Thêm thành viên
        </button>
      </div>

      <div className="space-y-4">
        {tenantMembers.length === 0 ? (
          <div className="rounded border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm text-neutral-500">
            Chưa có thành viên đi kèm. Bấm{" "}
            <span className="font-semibold">Thêm thành viên</span> nếu ở nhóm.
          </div>
        ) : (
          tenantMembers.map((member, index: number) => (
            <div
              key={`tenant-${index}`}
              className="rounded border border-neutral-200 bg-neutral-50 p-4 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-neutral-700">
                  Thành viên {index + 1}
                </p>
                <button
                  className="text-sm font-semibold text-red-600 hover:underline"
                  onClick={() => removeTenantMember(index)}
                  type="button"
                >
                  Xóa
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Họ tên
                  </label>
                  <input
                    className="w-full border p-3 text-sm"
                    value={member.fullName || ""}
                    onChange={(e) =>
                      updateTenantMember(index, "fullName", e.target.value)
                    }
                    placeholder="Nhập họ tên"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    CCCD
                  </label>
                  <input
                    className="w-full border p-3 text-sm"
                    value={member.cccd || ""}
                    onChange={(e) =>
                      updateTenantMember(index, "cccd", e.target.value)
                    }
                    placeholder="Nhập CCCD"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Số điện thoại
                  </label>
                  <input
                    className="w-full border p-3 text-sm"
                    value={member.phone || ""}
                    onChange={(e) =>
                      updateTenantMember(index, "phone", e.target.value)
                    }
                    placeholder="Nhập SĐT"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Email
                  </label>
                  <input
                    className="w-full border p-3 text-sm"
                    value={member.email || ""}
                    onChange={(e) =>
                      updateTenantMember(index, "email", e.target.value)
                    }
                    placeholder="Nhập email"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Giới tính
                  </label>
                  <select
                    className="w-full h-12 rounded border border-neutral-300 bg-white px-3 text-sm"
                    value={member.gender || ""}
                    onChange={(e) =>
                      updateTenantMember(index, "gender", e.target.value)
                    }
                  >
                    <option value="">Chọn giới tính</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                <div>
                  <DateCalendarField
                    label="Ngày sinh"
                    value={member.dob || ""}
                    onChange={(nextValue) =>
                      updateTenantMember(index, "dob", nextValue)
                    }
                    isDOB={true}
                    inputClassName="w-full border border-neutral-300 p-3 text-sm rounded bg-white"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
