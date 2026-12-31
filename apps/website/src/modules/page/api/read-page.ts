import { PageSchema } from "@repo/contracts";
import { readLinks, readPage } from "@repo/db";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { AppDeps } from "#/app";

import { imagesOrDefault } from "../utils/images-or-default";
import { pickImage } from "../utils/pick-image";

export const fetchPage = createServerFn({ method: "GET" })
  .validator(z.string())
  .handler(async ({ data: username, context }) => {
    if (!context) throw new Error("The request has no dependencies");
    const { db }: AppDeps = context;
    const page = await db((open) => readPage(open, username));
    if (!page) throw notFound();
    const links = await db((open) => readLinks(open, username));
    return PageSchema.parse({
      ...page,
      links: links.map((link) => ({ ...link, endsAt: link.endsAt?.toISOString() ?? null })),
      loadedAt: new Date().toISOString(),
      avatar: pickImage(imagesOrDefault(page.avatarImages, "/default/default-avatar.png"), Math.random()),
      coverImages: imagesOrDefault(page.coverImages, "/default/default-cover.png"),
    });
  });
