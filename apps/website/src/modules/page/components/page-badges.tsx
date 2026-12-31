import type { PageBadge } from "@repo/contracts";

type PageBadgesProps = { badges: PageBadge[] };

const STAR =
  "M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z";
const HEART =
  "M9.653 16.915l-.005-.003-.019-.01a20.759 20.759 0 01-1.162-.682 22.045 22.045 0 01-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 018-2.828A4.5 4.5 0 0118 7.5c0 2.852-2.044 5.233-3.885 6.82a22.049 22.049 0 01-3.744 2.582l-.019.01-.005.003h-.002a.739.739 0 01-.69.001l-.002-.001z";
const LEAF =
  "M272 96c-78.6 0-145.1 51.5-167.7 122.5c33.6-17 71.5-26.5 111.7-26.5h88c8.8 0 16 7.2 16 16s-7.2 16-16 16H288 216s0 0 0 0c-16.6 0-32.7 1.9-48.2 5.4c-25.9 5.9-50 16.4-71.4 30.7c0 0 0 0 0 0C38.3 298.8 0 364.9 0 440v16c0 13.3 10.7 24 24 24s24-10.7 24-24V440c0-48.7 20.7-92.5 53.8-123.2C121.6 392.3 190.3 448 272 448l1 0c132.1-.7 239-130.9 239-291.4c0-42.6-7.5-83.1-21.1-119.6c-2.6-6.9-12.7-6.6-16.2-.1C455.9 72.1 418.7 96 376 96L272 96z";

type BadgeLook = {
  title: string;
  icon: { viewBox: string; path: string } | { src: string };
  creator?: { label: string; root: string };
};

type BadgeLooks = { [Kind in PageBadge["kind"]]: BadgeLook };

const LOOKS: BadgeLooks = {
  pro: { title: "Pro", icon: { viewBox: "0 0 20 20", path: STAR } },
  patreon: { title: "Patreon", icon: { viewBox: "0 0 512 512", path: LEAF } },
  sponsor: { title: "Sponsor", icon: { viewBox: "0 0 20 20", path: HEART } },
  invited: { title: "Featured", icon: { src: "/badge/lynkfire.png" } },
  mallow: {
    title: "Mallow",
    icon: { src: "/badge/mallow.png" },
    creator: { label: "Mallow Creator", root: "https://www.mallow.art/u/" },
  },
  drip: {
    title: "Drip",
    icon: { src: "/badge/drip.png" },
    creator: { label: "Drip Creator", root: "https://drip.haus/" },
  },
};

function BadgeIcon({ icon }: { icon: BadgeLook["icon"] }) {
  if ("src" in icon) return <img src={icon.src} alt="" className="h-4 w-4" />;
  return (
    <svg viewBox={icon.viewBox} fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d={icon.path} />
    </svg>
  );
}

function Badge({ badge }: { badge: PageBadge }) {
  const { title, icon, creator } = LOOKS[badge.kind];

  return (
    <div className="group/badge relative">
      <button
        type="button"
        aria-label={`${title} badge`}
        className="block cursor-pointer rounded-lg bg-white p-1 text-black shadow-sm shadow-black/10 dark:bg-black dark:text-white"
      >
        <BadgeIcon icon={icon} />
      </button>
      <div className="invisible absolute top-full left-1/2 z-50 -translate-x-1/2 pt-1 group-focus-within/badge:visible group-hover/badge:visible">
        <div className="rounded-md border border-gray-100 bg-white p-2 whitespace-nowrap shadow-md dark:border-gray-800 dark:bg-black">
          <div className="flex items-center gap-2 px-2 text-gray-400 dark:text-gray-600">
            <BadgeIcon icon={icon} />
            {creator && badge.username ? (
              <a
                href={`${creator.root}${encodeURIComponent(badge.username)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 font-bold tracking-wider text-purple-600 hover:underline hover:underline-offset-4 dark:text-gray-600"
              >
                {badge.username}
              </a>
            ) : (
              <span className="mt-0.5 font-bold tracking-wider">{creator?.label ?? title}</span>
            )}
          </div>
          {creator && badge.username ? (
            <span className="ml-8 text-sm tracking-wider text-gray-400 dark:text-gray-600">{creator.label}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function PageBadges({ badges }: PageBadgesProps) {
  return (
    <div className="flex gap-1 -space-x-3 hover:space-x-0">
      {badges.map((badge) => (
        <Badge key={badge.kind} badge={badge} />
      ))}
    </div>
  );
}
