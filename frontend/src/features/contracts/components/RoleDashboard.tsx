import type { WorkspaceSection } from "../routes";
import { useWorkspaceModel } from "../state/useWorkspaceModel";
import type { UserAccount } from "../types";
import { ContractSidebar } from "./ContractSidebar";
import { RoleFilters } from "./RoleFilters";
import { RoleHeader } from "./RoleHeader";
import { WorkspaceDialogs } from "./WorkspaceDialogs";
import { WorkspacePanels } from "./WorkspacePanels";

export function RoleDashboard({
  currentUser,
  onLogout,
  section,
}: {
  currentUser: UserAccount;
  onLogout: () => void;
  section: WorkspaceSection;
}) {
  const model = useWorkspaceModel(currentUser, section);
  const {
    actionMessage,
    activeTab,
    apiError,
    failedResources,
    fetchData,
    loading,
    role,
    setActiveTab,
  } = model;

  return (
    <main className="min-h-screen bg-[#f5f7f4] text-[#172018]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <ContractSidebar
          currentUser={currentUser}
          onLogout={onLogout}
          role={role}
          section={section}
          onSelectSection={setActiveTab}
        />
        <section className="px-5 py-5 md:px-8 space-y-6 min-w-0">
          <RoleHeader currentUser={currentUser} section={section} />
          {failedResources.length > 0 && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              <p>Không thể tải {failedResources.join(", ")}.</p>
              <button
                className="rounded border border-amber-400 px-3 py-1 font-semibold disabled:opacity-50"
                disabled={loading}
                onClick={() => void fetchData()}
                type="button"
              >
                Tải lại dữ liệu
              </button>
            </div>
          )}
          {apiError && (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 rounded-md"
            >
              Lỗi: {apiError}
            </div>
          )}
          {actionMessage && !["pdk", "lxp"].includes(activeTab) && (
            <div
              role="status"
              className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 rounded-md"
            >
              Thành công: {actionMessage}
            </div>
          )}
          <div className="bg-white border border-[#d8ded4] rounded-md p-6 shadow-sm">
            {activeTab !== "pdc" && <RoleFilters model={model} />}
            <WorkspacePanels model={model} />
          </div>
        </section>
      </div>
      <WorkspaceDialogs model={model} />
    </main>
  );
}
