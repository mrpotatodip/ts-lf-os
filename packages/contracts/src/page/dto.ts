import { z } from "zod";

export const PageSchema = z.object({
  username: z.string(),
  displayName: z.string(),
  tag: z.string(),
  about: z.string(),
  avatar: z.string(),
  coverImages: z.string().array(),
});

export type Page = z.infer<typeof PageSchema>;
