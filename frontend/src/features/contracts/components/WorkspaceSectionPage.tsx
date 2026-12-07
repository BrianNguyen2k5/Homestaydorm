"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  canAccessSection,
  getWorkspaceEntry,
  type WorkspaceSection,
} from "../routes";
import { RoleDashboard } from "./RoleDashboard";
import { useWorkspaceSession } from "./WorkspaceSession";

export function WorkspaceSectionPage({
  section,
}: {
  section?: WorkspaceSection;
}) {
  const { currentUser, onLogout } = useWorkspaceSession();
  const router = useRouter();
  const role = currentUser.role;
  const redirectTo =
    section && canAccessSection(role, section) ? null : getWorkspaceEntry(role);

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (!section || redirectTo) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm font-semibold">
        Đang mở trang nghiệp vụ...
      </main>
    );
  }

  return (
    <RoleDashboard
      currentUser={currentUser}
      onLogout={onLogout}
      section={section}
    />
  );
}
