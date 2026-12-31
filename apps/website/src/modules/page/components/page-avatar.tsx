import type { PageBadge } from "@repo/contracts";

import { PageBadges } from "./page-badges";

type PageAvatarProps = { image: string; username: string; badges: PageBadge[] };

export function PageAvatar({ image, username, badges }: PageAvatarProps) {
  return (
    <section className="relative z-20 flex">
      <div className="absolute -top-[50px] left-8">
        <div className="flex items-center gap-4">
          <div className="z-50 flex h-[100px] w-[100px] items-center justify-center overflow-hidden rounded-full bg-white transition delay-100 duration-300 hover:scale-110 dark:bg-black">
            <img src={image} alt={username} className="h-[100px] w-[100px] object-cover" />
          </div>
          <PageBadges badges={badges} />
        </div>
      </div>
    </section>
  );
}
