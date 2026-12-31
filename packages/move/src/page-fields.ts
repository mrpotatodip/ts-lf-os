import type { ImportedPage } from "@repo/db";
import { z } from "zod";

import type { Profile } from "./firestore-export.ts";
import { linkFields } from "./link-fields.ts";

const FontPartSchema = z.string().min(1).optional().catch(undefined);

const FontSchema = z
  .object({ family: FontPartSchema, weight: FontPartSchema, style: FontPartSchema })
  .transform((font) => JSON.parse(JSON.stringify(font)));

const fontOf = (fonts: Profile["fonts"], prefix: string) =>
  FontSchema.parse({
    family: fonts[`${prefix}_fontfamily`],
    weight: fonts[`${prefix}_fontweight`],
    style: fonts[`${prefix}_fontStyle`],
  });

const imageList = ({ image, images }: Profile["avatar"]) => {
  if (images.length > 0) return images;
  return image ? [image] : [];
};

export function pageFields(accountId: string, username: string, profile: Profile) {
  const { info, css, meta, web3, fonts } = profile;
  const links = profile.links.map(linkFields);
  const page: Omit<ImportedPage, "isPrimary" | "sharesCapitals"> = {
    accountId,
    username,
    displayName: info.name || username,
    tag: info.tag,
    tags: profile.bio,
    about: profile.bioAbout,
    avatarImages: imageList(profile.avatar),
    coverImages: imageList(profile.cover),
    theme: profile.theme,
    screen: profile.screen,
    backgroundColor: css.bg.backgroundColor,
    backgroundImage: css.bg.backgroundImage,
    fonts: {
      name: fontOf(fonts, "profilename"),
      about: fontOf(fonts, "profilebio"),
      link: fontOf(fonts, "profilelink"),
    },
    logoImage: profile.logo.image,
    faviconImage: profile.favicon.image,
    metaTitle: meta.title,
    metaDescription: meta.description,
    googleAnalyticsId: profile.analytics.google_analytics_4,
    mallowWallet: web3.mallow,
    mallowUsername: web3.mallow_username,
    dripWallet: web3.drip,
    dripUsername: web3.drip_username,
    links: links.map((link) => link.fields),
  };
  return { page, links };
}
