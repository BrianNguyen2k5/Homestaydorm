import { notFound } from "next/navigation";
import { WorkspaceSectionPage } from "@/features/contracts/components/WorkspaceSectionPage";
import {
  getSectionForSlug,
  getSectionSlug,
  workspaceSections,
} from "@/features/contracts/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return workspaceSections.map((section) => ({
    section: getSectionSlug(section),
  }));
}

export default async function OperationsSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section: slug } = await params;
  const section = getSectionForSlug(slug);
  if (!section) notFound();

  return <WorkspaceSectionPage key={section} section={section} />;
}
