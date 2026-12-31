import { getRouteApi } from "@tanstack/react-router";

import { PageAvatar } from "./page-avatar";
import { PageCover } from "./page-cover";
import { PageLink } from "./page-link";

const route = getRouteApi("/$username");

export function PageProfile() {
  const page = route.useLoaderData();

  return (
    <main className="relative h-full w-full overflow-x-scroll p-2">
      <div className="m-auto my-8 flex w-[415px] flex-col gap-[15px] md:w-[950px] md:gap-[30px]">
        <section className="overflow-hidden rounded-b-2xl shadow-md shadow-black/10">
          <PageCover images={page.coverImages} username={page.username} />
          <PageAvatar image={page.avatar} username={page.username} />
          <section className="flex flex-col items-start justify-between gap-4 bg-white p-8 pt-16 shadow-md shadow-black/20 dark:bg-black">
            <div>
              <h1 className="text-xl font-extrabold tracking-wide lg:text-2xl dark:text-gray-600">
                {page.displayName}
              </h1>
              <h4 className="leading-tight font-medium tracking-wide text-gray-400 dark:text-gray-600">{page.tag}</h4>
            </div>
            {page.about ? (
              <p className="w-full leading-relaxed tracking-wide text-gray-500 md:w-3/4 md:text-lg dark:text-gray-600">
                {page.about}
              </p>
            ) : null}
          </section>
        </section>
        <section className="flex w-[415px] flex-wrap gap-[15px] md:w-[950px] md:gap-[30px]">
          {page.links.map((link) => (
            <PageLink key={link.id} link={link} loadedAt={page.loadedAt} />
          ))}
        </section>
      </div>
    </main>
  );
}
