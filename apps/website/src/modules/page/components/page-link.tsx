import type { Link, PageFont, Screen } from "@repo/contracts";

import { fontClass } from "../utils/font-class";
import { linkSizeClass } from "../utils/link-size-class";
import { PageLinkCountdown } from "./page-link-countdown";
import { PageLinkImage } from "./page-link-image";

type PageLinkProps = { link: Link; font: PageFont; loadedAt: string; screen: Screen };

export function PageLink({ link, font, loadedAt, screen }: PageLinkProps) {
  const sizeClass = linkSizeClass(link.size, screen);
  if (!sizeClass) return null;

  const isSection = link.type === "section";
  const isMallow = link.type === "mallow";
  const isStill = isSection || link.type === "text";
  const hasAddress = !isStill && link.url !== "";
  const name = link.label || link.description;
  const hoverClass = isStill ? "" : "transition duration-200 ease-linear hover:scale-[1.02]";
  const animationClass = link.animation === "heartbeat" ? "motion-safe:animate-heartbeat" : "";

  return (
    <section className={`group relative overflow-hidden rounded-2xl ${sizeClass} ${hoverClass} ${animationClass}`}>
      {isSection ? null : (
        <div className={`h-full ${isStill ? "" : "transition duration-200 ease-linear group-hover:scale-105"}`}>
          <PageLinkImage image={link.image} images={link.images} alt={name} />
        </div>
      )}
      {hasAddress ? (
        <a className="absolute inset-0 z-10 cursor-pointer" href={link.url} target="_blank" rel="noopener noreferrer">
          <span className="sr-only">{name || link.url}</span>
        </a>
      ) : null}
      <section className="absolute inset-0 h-full w-full p-2">
        {isMallow ? (
          <div className="absolute right-2 rounded-full bg-[#F6A4C8] px-1 dark:bg-black/40">
            <img src="/mallow.png" alt="Mallow" className="h-6 w-6" />
          </div>
        ) : null}
        {isStill || isMallow ? null : (
          <div className="absolute right-2 hidden rounded-full bg-white/40 px-2 py-1 group-hover:block dark:bg-black/40">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
              />
            </svg>
          </div>
        )}
        <section className="absolute bottom-0 py-2 text-black dark:text-white">
          <h2
            style={{ color: link.labelColor }}
            className={`boxLabel scroll-m-20 tracking-wider ${fontClass(font, "font-extrabold")}`}
          >
            {link.label}
          </h2>
          {isMallow ? (
            link.endsAt && <PageLinkCountdown endsAt={link.endsAt} loadedAt={loadedAt} />
          ) : (
            <p
              style={{ color: link.descriptionColor }}
              className={`boxDescription scroll-m-20 text-[70%] leading-normal tracking-wider ${fontClass(font, "font-light")}`}
            >
              {link.description}
            </p>
          )}
        </section>
      </section>
    </section>
  );
}
