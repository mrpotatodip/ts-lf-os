import { getRouteApi } from "@tanstack/react-router";
import type { ReactNode } from "react";

import type { DashboardSectionName } from "../utils/dashboard-navs";
import { DashboardPreview } from "./dashboard-preview";
import { DashboardSubNav } from "./dashboard-sub-nav";

const route = getRouteApi("/db");

type DashboardWorkspaceProps = {
  section: DashboardSectionName | null;
  list?: ReactNode;
  children?: ReactNode;
  version?: number;
};

// -----
// The columns beside the rail: the section's own list, the panel of the thing
// being done, and the preview of the Page.
// -----
export function DashboardWorkspace({ section, list, children, version }: DashboardWorkspaceProps) {
  const { page } = route.useLoaderData();

  return (
    <>
      {section ? <DashboardSubNav section={section} /> : null}
      {list ? (
        <section className="fixed left-[60px] z-40 flex h-screen w-[240px] flex-col gap-3 overflow-y-auto bg-[#FAFBFB] px-4 pt-4 pb-8">
          {list}
        </section>
      ) : null}
      {children ? (
        <section className="fixed left-[300px] z-40 flex h-screen w-[400px] flex-col gap-3 overflow-y-auto bg-[#FAFBFB] px-8 pt-4 pb-8">
          {children}
        </section>
      ) : null}
      {section === "admin" ? null : (
        <div className={children ? "ml-[640px]" : "ml-[240px]"}>
          {page ? <DashboardPreview address={page.previewUrl} version={version} /> : <p>You have no Page yet.</p>}
        </div>
      )}
    </>
  );
}
