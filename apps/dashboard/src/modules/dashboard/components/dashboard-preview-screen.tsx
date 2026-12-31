import { getRouteApi } from "@tanstack/react-router";

import { DashboardPreview } from "./dashboard-preview";

const route = getRouteApi("/db");

export function DashboardPreviewScreen() {
  const { page } = route.useLoaderData();

  return page ? <DashboardPreview address={page.previewUrl} /> : <p>You have no Page yet.</p>;
}
