import type { Page } from "@repo/contracts";

import { pageAddress, siteAddress } from "./page-address";

const FONT_FILES =
  "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,700;0,800;1,400;1,700&family=Open+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Silkscreen:wght@400;700&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap";

const previewMeta = (page: Page) => {
  const fallback = `${page.username} | Lynkfire`;
  const title = page.metaTitle || fallback;
  const description = page.metaDescription ? `${page.username} | ${page.metaDescription}` : fallback;
  const image = siteAddress(page.previewImage);
  return [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: pageAddress(page.username) },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:creator", content: "@lynkfire" },
    { name: "twitter:site:id", content: "1467726470533754880" },
    { name: "twitter:creator:id", content: "1467726470533754880" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
};

const analyticsScripts = (ids: Page["analyticsIds"]) => {
  const [first] = ids;
  if (!first) return [];
  const configure = ids.map((id) => `gtag("config",${JSON.stringify(id)});`).join("");
  return [
    { src: `https://www.googletagmanager.com/gtag/js?id=${first}`, async: true },
    {
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());${configure}`,
    },
  ];
};

export const pageHead = (page: Page, isPreview: boolean) => ({
  meta: previewMeta(page),
  links: [
    ...(page.favicon ? [{ rel: "icon", href: page.favicon }] : []),
    { rel: "apple-touch-icon", href: page.avatar },
    { rel: "stylesheet", href: FONT_FILES },
  ],
  scripts: isPreview ? [] : analyticsScripts(page.analyticsIds),
});
