import { z } from "zod";

import { NewUsernameSchema } from "../sign-up/dto.ts";

// -----
// A colour goes into a style, so it is a hex value, a colour name or an rgb or
// hsl call with numbers only: nothing that ends the value or loads an address.
// -----
export const CssColorSchema = z
  .string()
  .trim()
  .regex(/^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|[a-z]+|(?:rgb|hsl)a?\([\d\s.,%/]+\))$/i);

export const LinkUrlSchema = z.url({ protocol: /^(https?|mailto|tel)$/ });

// -----
// The current app stores an animation but never draws it, so a Page keeps each value and stays still.
// -----
export const LinkAnimationSchema = z.enum(["none", "heartbeat", "flash"]);

export const PageThemeSchema = z.enum(["light", "dark"]);

export const ScreenSchema = z.enum(["live", "preview"]);

export const PageImageSchema = z.string().regex(/^(?:https?:\/\/|\/(?!\/))[^\s"\\<>]+$/);

export const FontFamilySchema = z.enum([
  "font-OpenSans",
  "font-Profile_Playfair",
  "font-Profile_SpaceMono",
  "font-Profile_Montserrat",
  "font-Profile_Silkscreen",
]);

export const FontWeightSchema = z.enum(["font-normal", "font-bold"]);

export const FontStyleSchema = z.enum(["not-italic", "italic"]);

export const PageFontSchema = z.object({
  family: FontFamilySchema.or(z.literal("")).catch(""),
  weight: FontWeightSchema.or(z.literal("")).catch(""),
  style: FontStyleSchema.or(z.literal("")).catch(""),
});

const APP_FONT = { family: "", weight: "", style: "" } as const;

export const PageFontsSchema = z.object({
  name: PageFontSchema.catch(APP_FONT),
  about: PageFontSchema.catch(APP_FONT),
  link: PageFontSchema.catch(APP_FONT),
});

export const PageBadgeSchema = z.object({
  kind: z.enum(["pro", "patreon", "sponsor", "invited", "mallow", "drip"]),
  username: z.string(),
});

export const AnalyticsIdSchema = z.string().regex(/^G-[A-Z0-9]{1,20}$/);

export const LinkSchema = z.object({
  id: z.string(),
  size: z.number(),
  type: z.string(),
  label: z.string(),
  description: z.string(),
  image: z.string(),
  images: z.string().array(),
  url: LinkUrlSchema.catch(""),
  labelColor: CssColorSchema.catch(""),
  descriptionColor: CssColorSchema.catch(""),
  animation: LinkAnimationSchema.catch("none"),
  endsAt: z.iso.datetime().nullable(),
});

export const PageSchema = z.object({
  username: z.string(),
  displayName: z.string(),
  tag: z.string(),
  about: z.string(),
  avatar: z.string(),
  coverImages: z.string().array(),
  theme: PageThemeSchema.catch("light"),
  screen: ScreenSchema.catch("live"),
  backgroundColor: CssColorSchema.catch(""),
  backgroundImage: PageImageSchema.catch(""),
  fonts: PageFontsSchema,
  metaTitle: z.string(),
  metaDescription: z.string(),
  previewImage: PageImageSchema,
  analyticsIds: AnalyticsIdSchema.array(),
  badges: PageBadgeSchema.array(),
  logo: z.string(),
  favicon: PageImageSchema.catch(""),
  links: LinkSchema.array(),
  loadedAt: z.iso.datetime(),
});

export const CopyPageBodySchema = z.object({ username: NewUsernameSchema });

export type CopyPageBody = z.infer<typeof CopyPageBodySchema>;
export type Link = z.infer<typeof LinkSchema>;
export type Screen = z.infer<typeof ScreenSchema>;
export type PageFont = z.infer<typeof PageFontSchema>;
export type PageBadge = z.infer<typeof PageBadgeSchema>;
export type Page = z.infer<typeof PageSchema>;
