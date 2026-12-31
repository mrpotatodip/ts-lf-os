import { getRouteApi } from "@tanstack/react-router";

import { DashboardWorkspace } from "#/modules/dashboard";

import { EditorAddPageForm } from "./editor-add-page-form";
import { EditorPanelHeader } from "./editor-panel-header";

const route = getRouteApi("/db/pro/add-profile");

export function EditorAddPageScreen() {
  const { page, design } = route.useLoaderData();

  if (!page || !design) return <DashboardWorkspace section="pro" />;

  return (
    <DashboardWorkspace section="pro">
      <EditorPanelHeader
        title="New Profile"
        subtitle="Adding new profile will replicate your existing profile setup."
      />
      <EditorAddPageForm key={page.id} page={page} isPro={design.isPro} />
    </DashboardWorkspace>
  );
}
