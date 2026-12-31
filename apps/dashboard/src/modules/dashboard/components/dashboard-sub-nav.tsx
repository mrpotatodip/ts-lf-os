import { Link } from "@tanstack/react-router";

import { DASHBOARD_NAVS, type DashboardSectionName } from "../utils/dashboard-navs";

type DashboardSubNavProps = { section: DashboardSectionName };

export function DashboardSubNav({ section }: DashboardSubNavProps) {
  return (
    <nav className="fixed left-[60px] z-40 flex h-screen w-[240px] flex-col gap-8 overflow-y-auto bg-[#F8F8F9] px-8 pt-4 pb-8">
      {DASHBOARD_NAVS[section].map((group) => (
        <section key={group.title} className="flex flex-col gap-2">
          <div>
            <p className="text-lg text-gray-600">
              <b>{group.title}</b>
            </p>
            <span className="text-sm text-gray-400">{group.help}</span>
          </div>
          {group.options.map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className="cursor-pointer text-gray-600 hover:text-purple-600 hover:underline hover:underline-offset-8"
              activeProps={{ className: "font-bold text-purple-600" }}
            >
              {label}
            </Link>
          ))}
        </section>
      ))}
    </nav>
  );
}
