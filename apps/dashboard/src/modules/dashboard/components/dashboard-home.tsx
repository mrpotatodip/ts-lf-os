import { getRouteApi, Link } from "@tanstack/react-router";

import { DashboardIcon } from "./dashboard-icon";
import { DashboardPageCard } from "./dashboard-page-card";

const route = getRouteApi("/db");

export function DashboardHome() {
  const { pages, page } = route.useLoaderData();

  return (
    <div className="flex flex-wrap gap-4 p-8">
      <div className="group flex h-[100px] w-[150px] flex-col gap-4 rounded-xl bg-gray-100 p-4">
        <p className="font-bold">New Profile</p>
        <Link
          to="/db/pro/add-profile"
          aria-label="Add Profile"
          className="invisible flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 p-1 group-focus-within:visible group-hover:visible hover:text-purple-600"
        >
          <DashboardIcon name="add" />
        </Link>
      </div>
      {pages.map((own, index) => (
        <DashboardPageCard key={own.id} page={own} isPrimary={index === 0} isActive={own.id === page?.id} />
      ))}
    </div>
  );
}
