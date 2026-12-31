import { z } from "zod";

export const LinkColorSchema = z.string().regex(/^#(?:[\da-f]{3}){1,2}$/i);

export const LinkUrlSchema = z.url({ protocol: /^(https?|mailto|tel)$/ });

export const LinkAnimationSchema = z.enum(["none", "heartbeat"]);

export const LinkSchema = z.object({
  id: z.string(),
  size: z.number(),
  type: z.string(),
  label: z.string(),
  description: z.string(),
  image: z.string(),
  images: z.string().array(),
  url: LinkUrlSchema.catch(""),
  labelColor: LinkColorSchema.catch(""),
  descriptionColor: LinkColorSchema.catch(""),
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
  links: LinkSchema.array(),
  loadedAt: z.iso.datetime(),
});

export type Link = z.infer<typeof LinkSchema>;
export type Page = z.infer<typeof PageSchema>;
