import { getRouteApi } from "@tanstack/react-router";

import { useTheme } from "../hooks/use-theme";
import { fontClass } from "../utils/font-class";
import { PageAvatar } from "./page-avatar";
import { PageCover } from "./page-cover";
import { PageLink } from "./page-link";
import { PageLogo } from "./page-logo";
import { PageShare } from "./page-share";
import { PageThemeToggle } from "./page-theme-toggle";

const route = getRouteApi("/$username");

const SCREEN_CLASSES = {
  live: {
    wrapper: "w-[415px] flex-col gap-[15px] md:w-[950px] md:gap-[30px]",
    links: "w-[415px] gap-[15px] md:w-[950px] md:gap-[30px]",
  },
  preview: {
    wrapper: "w-[320px] md:w-[510px] gap-5 md:gap-[10px]",
    links: "w-[320px] md:w-[510px] gap-5 md:gap-[10px]",
  },
};

export function PageProfile() {
  const page = route.useLoaderData();
  const { theme, toggle } = useTheme(page.theme);
  // -----
  // The editor's preview is narrower than a browser window, whatever the
  // Page's Screen setting.
  // -----
  const screen = "preview" in route.useSearch() ? "preview" : page.screen;

  return (
    <main
      style={{
        backgroundColor: page.backgroundColor || undefined,
        backgroundImage: page.backgroundImage ? `url("${page.backgroundImage}")` : undefined,
      }}
      className={`${theme} bg-cover bg-fixed bg-center bg-no-repeat relative min-h-screen w-full overflow-x-scroll bg-white p-2 text-[hsl(222.2_84%_4.9%)] dark:bg-[hsl(222.2_84%_4.9%)] dark:text-[hsl(210_40%_98%)]`}
    >
      <PageThemeToggle theme={theme} onToggle={toggle} />
      <div className={`m-auto my-8 flex flex-col ${SCREEN_CLASSES[screen].wrapper}`}>
        <section className="rounded-b-2xl shadow-md shadow-black/10">
          <PageCover images={page.coverImages} username={page.username} />
          <PageAvatar image={page.avatar} username={page.username} badges={page.badges} />
          <section className="flex flex-col items-start justify-between gap-4 rounded-b-2xl bg-white p-8 pt-16 shadow-md shadow-black/20 dark:bg-black">
            <div className="flex gap-4">
              <div>
                <h1
                  className={`text-xl tracking-wide lg:text-2xl dark:text-gray-600 ${fontClass(page.fonts.name, "font-extrabold")}`}
                >
                  {page.displayName}
                </h1>
                <h4 className="leading-tight font-medium tracking-wide text-gray-400 dark:text-gray-600">{page.tag}</h4>
              </div>
              <PageShare username={page.username} />
            </div>
            {page.about ? (
              <p
                className={`w-full leading-relaxed tracking-wide text-gray-500 md:w-3/4 md:text-lg dark:text-gray-600 ${fontClass(page.fonts.about)}`}
              >
                {page.about}
              </p>
            ) : null}
          </section>
        </section>
        <section className={`flex flex-wrap ${SCREEN_CLASSES[screen].links}`}>
          {page.links.map((link) => (
            <PageLink key={link.id} link={link} font={page.fonts.link} loadedAt={page.loadedAt} screen={screen} />
          ))}
        </section>
        <PageLogo image={page.logo} username={page.username} />
      </div>
    </main>
  );
}
