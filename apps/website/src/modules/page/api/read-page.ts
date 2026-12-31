import { PageImageSchema, PageSchema } from "@repo/contracts";
import { readLinks, readPage } from "@repo/db";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { AppDeps } from "#/app";

import { imagesOrDefault } from "../utils/images-or-default";
import { pageAnalyticsIds } from "../utils/page-analytics-ids";
import { pageBadges } from "../utils/page-badges";
import { pageLogo } from "../utils/page-logo";
import { pickImage } from "../utils/pick-image";

const DEFAULT_AVATAR = "/default/default-avatar.png";

// -----
// The router sends an error's message to the browser, so a database error is
// replaced before it leaves the server.
// -----
const unreadable = (): never => {
  throw new Error("The Page cannot be read");
};

export const fetchPage = createServerFn({ method: "GET" })
  .validator(z.string())
  .handler(async ({ data: username, context }) => {
    if (!context) throw new Error("The request has no dependencies");
    const { db, analyticsId }: AppDeps = context;
    const page = await db((open) => readPage(open, username)).catch(unreadable);
    if (!page) throw notFound();
    const links = await db((open) => readLinks(open, username)).catch(unreadable);
    return PageSchema.parse({
      ...page,
      previewImage: PageImageSchema.catch(DEFAULT_AVATAR).parse(page.avatarImages[0] ?? DEFAULT_AVATAR),
      analyticsIds: pageAnalyticsIds(analyticsId, page.googleAnalyticsId),
      badges: pageBadges(
        page.isPro ? page.proVia : null,
        [page.mallowWallet, page.mallowUsername],
        [page.dripWallet, page.dripUsername],
      ),
      logo: pageLogo(page.isPro ?? false, page.logoImage),
      favicon: page.faviconImage,
      links: links.map((link) => ({ ...link, endsAt: link.endsAt?.toISOString() ?? null })),
      loadedAt: new Date().toISOString(),
      avatar: pickImage(imagesOrDefault(page.avatarImages, DEFAULT_AVATAR), Math.random()),
      coverImages: imagesOrDefault(page.coverImages, "/default/default-cover.png"),
    });
  });
