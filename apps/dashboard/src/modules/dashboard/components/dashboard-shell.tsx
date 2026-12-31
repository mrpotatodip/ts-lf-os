import { getRouteApi, Outlet } from "@tanstack/react-router";

import { DashboardRail } from "./dashboard-rail";

const route = getRouteApi("/db");

export function DashboardShell() {
  const { page, images } = route.useLoaderData();

  return (
    <div className="min-h-screen">
      <DashboardRail page={page} avatar={images.avatar[0]} />
      <main className="ml-[60px]">
        <Outlet />
      </main>
    </div>
  );
}
