import { z } from "zod";

import {
  AnalyticsIdSchema,
  BackgroundColorSchema,
  FontFamilySchema,
  FontStyleSchema,
  FontWeightSchema,
  PageFontsSchema,
  PageThemeSchema,
  ScreenSchema,
} from "../page/dto.ts";

// -----
// The longest text each field of the editor takes. A moved Page may hold more,
// which still shows, and is only refused when its creator saves that field.
// -----
export const DESIGN_MAX_LENGTHS = {
  displayName: 100,
  tags: 500,
  about: 5000,
  creator: 100,
  metaTitle: 100,
  metaDescription: 300,
} as const;

const singleLine = (max: number) =>
  z
    .string()
    .max(max, `Use at most ${max} characters`)
    .regex(/^\P{Cc}*$/u, "Use one line of text");

const creator = singleLine(DESIGN_MAX_LENGTHS.creator);

const fontChoice = z.strictObject({
  family: FontFamilySchema.or(z.literal("")),
  weight: FontWeightSchema.or(z.literal("")),
  style: FontStyleSchema.or(z.literal("")),
});

export const UpdateDesignBodySchema = z
  .strictObject({
    displayName: singleLine(DESIGN_MAX_LENGTHS.displayName).trim().min(1, "Enter a display name"),
    about: z
      .string()
      .max(DESIGN_MAX_LENGTHS.about, `Use at most ${DESIGN_MAX_LENGTHS.about} characters`)
      .regex(/^(?:\P{Cc}|[\t\n\r])*$/u, "Use plain text"),
    tags: singleLine(DESIGN_MAX_LENGTHS.tags),
    theme: PageThemeSchema,
    screen: ScreenSchema,
    backgroundColor: BackgroundColorSchema.or(z.literal("")),
    mallowUsername: creator,
    mallowWallet: creator,
    dripUsername: creator,
    dripWallet: creator,
    metaTitle: singleLine(DESIGN_MAX_LENGTHS.metaTitle).trim(),
    metaDescription: singleLine(DESIGN_MAX_LENGTHS.metaDescription).trim(),
    googleAnalyticsId: z
      .string()
      .trim()
      .refine((id) => id === "" || AnalyticsIdSchema.safeParse(id).success, "Use a Measurement ID like G-XXXXXXXXXX"),
    fonts: z.strictObject({ name: fontChoice, about: fontChoice, link: fontChoice }).partial(),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Change at least one setting");

export const PageDesignSchema = z.object({
  displayName: z.string(),
  about: z.string(),
  tags: z.string(),
  theme: PageThemeSchema.catch("light"),
  screen: ScreenSchema.catch("live"),
  backgroundColor: z.string(),
  backgroundImage: z.string(),
  mallowUsername: z.string(),
  mallowWallet: z.string(),
  dripUsername: z.string(),
  dripWallet: z.string(),
  metaTitle: z.string(),
  metaDescription: z.string(),
  googleAnalyticsId: z.string(),
  fonts: PageFontsSchema,
  logoImage: z.string(),
  faviconImage: z.string(),
  isPro: z.boolean(),
});

export type UpdateDesignBody = z.infer<typeof UpdateDesignBodySchema>;
export type PageDesign = z.infer<typeof PageDesignSchema>;
