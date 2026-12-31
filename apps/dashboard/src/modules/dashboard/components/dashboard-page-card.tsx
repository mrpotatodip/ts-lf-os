import type { OwnPageListItem } from "@repo/contracts";
import { Link } from "@tanstack/react-router";

import { DashboardIcon } from "./dashboard-icon";

const BUTTON =
  "flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/80 p-1 hover:text-purple-600";

type DashboardPageCardProps = { page: OwnPageListItem; isPrimary: boolean; isActive: boolean };

export function DashboardPageCard({ page, isPrimary, isActive }: DashboardPageCardProps) {
  const address = new URL(page.previewUrl);

  return (
    <div
      className={`group flex h-[100px] flex-col justify-between rounded-xl p-4 ${isPrimary ? "w-[200px]" : "w-[150px]"} ${isActive ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-600"}`}
    >
      <p className="flex items-center gap-2 font-bold">
        <span className="truncate">{page.username}</span>
        {isPrimary ? <span className="rounded bg-white/80 px-1 text-xs text-purple-600">Primary</span> : null}
      </p>
      <div className="invisible flex gap-2 text-gray-600 group-focus-within:visible group-hover:visible">
        {isActive ? null : (
          <Link to="/db" search={{ page: page.id }} aria-label={`Set ${page.username} active`} className={BUTTON}>
            <DashboardIcon name="setActive" />
          </Link>
        )}
        <a
          href={`${address.origin}${address.pathname}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${page.username}`}
          className={BUTTON}
        >
          <DashboardIcon name="link" className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
