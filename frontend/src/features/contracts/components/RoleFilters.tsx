import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "activeTab"
    | "filterGender"
    | "filterStatus"
    | "filterType"
    | "getStatusOptions"
    | "searchTerm"
    | "setFilterGender"
    | "setFilterStatus"
    | "setFilterType"
    | "setSearchTerm"
    | "showStatusFilter"
  >;
};

export function RoleFilters({
  model: {
    activeTab,
    filterGender,
    filterStatus,
    filterType,
    getStatusOptions,
    searchTerm,
    setFilterGender,
    setFilterStatus,
    setFilterType,
    setSearchTerm,
    showStatusFilter,
  },
}: Props) {
  return (
    <div className="mb-6 flex flex-wrap gap-3 items-center">
      {/* General Text Search */}
      <div className="relative w-full md:max-w-xs">
        <input
          type="text"
          placeholder="Tìm theo mã, tên, SĐT, CCCD..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-4 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none transition"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-600 text-xs font-semibold cursor-pointer"
          >
            Xoá
          </button>
        )}
      </div>

      {/* Dynamic Status Filter Dropdown */}
      {showStatusFilter() && (
        <div className="w-full md:w-auto">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-3 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none outline-none transition cursor-pointer"
          >
            <option value="">-- Tất cả trạng thái --</option>
            {getStatusOptions().map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Dynamic Type Filter Dropdown (pdk only) */}
      {activeTab === "pdk" && (
        <div className="w-full md:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-3 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none outline-none transition cursor-pointer"
          >
            <option value="">-- Tất cả hình thức --</option>
            <option value="Đặt giường">Đặt giường</option>
            <option value="Đặt phòng">Đặt phòng</option>
          </select>
        </div>
      )}

      {/* Dynamic Gender Filter Dropdown (pdk & phong only) */}
      {(activeTab === "pdk" || activeTab === "phong") && (
        <div className="w-full md:w-auto">
          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-3 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none outline-none transition cursor-pointer"
          >
            <option value="">-- Tất cả giới tính --</option>
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
          </select>
        </div>
      )}
    </div>
  );
}
