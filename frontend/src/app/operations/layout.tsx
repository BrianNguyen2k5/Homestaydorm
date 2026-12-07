import type { ReactNode } from "react";
import { WorkspaceSession } from "@/features/contracts/components/WorkspaceSession";

export default function OperationsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <WorkspaceSession>{children}</WorkspaceSession>;
}
