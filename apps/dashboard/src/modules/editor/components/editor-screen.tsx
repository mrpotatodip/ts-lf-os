import { getRouteApi } from "@tanstack/react-router";

import { DashboardWorkspace } from "#/modules/dashboard";

import { EditorContent } from "./editor-content";

const route = getRouteApi("/db/content/");

export function EditorScreen() {
  const { page, links } = route.useLoaderData();

  return page ? <EditorContent key={page.id} page={page} links={links} /> : <DashboardWorkspace section={null} />;
}
