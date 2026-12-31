import { getRouteApi } from "@tanstack/react-router";

import { DashboardWorkspace } from "#/modules/dashboard";

import { isLinkAction } from "../utils/link-actions";
import { EditorContent } from "./editor-content";

const route = getRouteApi("/db/content/$action/$linkId");

export function EditorActionScreen() {
  const { page, links } = route.useLoaderData();
  const { action, linkId } = route.useParams();
  const { index } = route.useSearch();

  return page && isLinkAction(action) ? (
    <EditorContent key={page.id} page={page} links={links} action={action} linkId={linkId} index={index} />
  ) : (
    <DashboardWorkspace section={null} />
  );
}
