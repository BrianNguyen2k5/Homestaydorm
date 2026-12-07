import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  canAccessSection,
  getSectionPath,
  isWorkspaceSection,
  type WorkspaceSection,
} from "../routes";
import type { UserAccount } from "../types";
import type { WorkspaceInlineView, WorkspaceView } from "./views";
import { useWorkspaceRecords } from "./WorkspaceRecordsProvider";
import { useWorkspaceDialogs } from "./useWorkspaceDialogs";
import { useWorkspaceLists } from "./useWorkspaceLists";

export function useWorkspaceModel(
  currentUser: UserAccount,
  section: WorkspaceSection,
) {
  const router = useRouter();
  const records = useWorkspaceRecords();
  const [inlineView, setInlineView] = useState<WorkspaceInlineView | null>(
    null,
  );
  const activeTab = inlineView ?? section;
  const lists = useWorkspaceLists(records, activeTab);
  const dialogs = useWorkspaceDialogs(records);

  function setActiveTab(view: WorkspaceView) {
    if (!isWorkspaceSection(view)) {
      setInlineView(view);
      return;
    }
    if (!canAccessSection(currentUser.role, view)) return;
    if (view === section) setInlineView(null);
    else router.push(getSectionPath(view));
  }

  return {
    ...records,
    ...lists,
    ...dialogs,
    currentUser,
    role: currentUser.role,
    activeTab,
    setActiveTab,
  };
}

export type WorkspaceModel = ReturnType<typeof useWorkspaceModel>;
