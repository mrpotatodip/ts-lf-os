import type { OwnPageListItem } from "@repo/contracts";
import { Link, useLocation } from "@tanstack/react-router";

import { useSignOut } from "#/modules/login";

import { DashboardIcon } from "./dashboard-icon";

const ITEM =
  "group relative flex h-10 w-10 transform cursor-pointer items-center justify-center rounded-lg transition duration-500 ease-in-out";
const IDLE = "bg-white text-black hover:rounded-2xl hover:bg-purple-600 hover:text-white";

const SECTIONS = [
  ["Web3", "/db/web3", "web3"],
  ["Pro", "/db/pro", "pro"],
  ["Page", "/db/page", "page"],
  ["Content", "/db/content", "content"],
] as const;

function Tooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute top-1 left-12 hidden rounded-full bg-purple-600 px-4 py-1.5 text-sm whitespace-nowrap text-white shadow-sm group-hover:block">
      {label}
    </span>
  );
}

type DashboardRailProps = { page: OwnPageListItem | null | undefined; avatar: string | undefined };

export function DashboardRail({ page, avatar }: DashboardRailProps) {
  const { pathname } = useLocation();
  const signOut = useSignOut();
  const site = page ? new URL(page.previewUrl) : null;
  const address = site ? `${site.origin}${site.pathname}` : "";
  const picture = site ? new URL(avatar ?? "/default/default-avatar.png", site).href : undefined;

  return (
    <nav className="fixed z-50 flex h-screen w-[60px] flex-col justify-between bg-[#eff0f0] p-0 pt-4">
      <div className="flex flex-col items-center gap-2">
        <Link to="/db" aria-label="Your Pages" className="group relative flex justify-center">
          {picture ? <img src={picture} alt="" className="inline aspect-square w-3/4 rounded-xl object-cover" /> : null}
          <Tooltip label={page?.username ?? "Your Pages"} />
        </Link>
        {SECTIONS.map(([label, to, icon]) => (
          <Link
            key={to}
            to={to}
            aria-label={label}
            className={`${ITEM} ${pathname.startsWith(to) ? "bg-purple-600 text-white" : IDLE}`}
          >
            <DashboardIcon name={icon} className="h-6 w-6" />
            <Tooltip label={label} />
          </Link>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2 pb-4">
        <a
          href={site?.origin}
          target="_blank"
          rel="noreferrer"
          aria-label="Lynkfire"
          className={`${ITEM} rounded-xl bg-white`}
        >
          <img src="/lynkfire-symbol-black.svg" alt="" className="w-5" />
          <Tooltip label="Lynkfire" />
        </a>
        <a
          href={`https://twitter.com/intent/tweet?url=${address}&text=${encodeURIComponent("Check out my @lynkfire page. It's awesome!")}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Tweet"
          className={`${ITEM} ${IDLE}`}
        >
          <DashboardIcon name="tweet" />
          <Tooltip label="Tweet" />
        </a>
        <button type="button" aria-label="Sign Out" onClick={signOut} className={`${ITEM} ${IDLE}`}>
          <DashboardIcon name="signOut" />
          <Tooltip label="Sign Out" />
        </button>
      </div>
    </nav>
  );
}
