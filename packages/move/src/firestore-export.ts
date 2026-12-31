import { z } from "zod";

const text = z.string().catch("");

const images = z.string().array().catch([]);

const imageField = z.object({ image: text, images }).catch({ image: "", images: [] });

// -----
// The current app stores a background as the CSS value `url(…)`, and writes
// `url(false)` for none.
// -----
const backgroundImage = text.transform((stored) => {
  const address = /^url\(\s*["']?(.*?)["']?\s*\)$/.exec(stored)?.[1] ?? stored;
  return address === "false" ? "" : address;
});

export const ProfileSchema = z.object({
  uid: text,
  info: z.object({ name: text, tag: text }).catch({ name: "", tag: "" }),
  bio: text,
  bioAbout: text,
  avatar: imageField,
  cover: imageField,
  css: z
    .object({ bg: z.object({ backgroundColor: text, backgroundImage }) })
    .catch({ bg: { backgroundColor: "", backgroundImage: "" } }),
  theme: z.enum(["light", "dark"]).catch("light"),
  screen: z.enum(["live", "preview"]).catch("live"),
  logo: imageField,
  favicon: imageField,
  meta: z.object({ title: text, description: text }).catch({ title: "", description: "" }),
  analytics: z.object({ google_analytics_4: text }).catch({ google_analytics_4: "" }),
  fonts: z.record(z.string(), z.json()).catch({}),
  web3: z
    .object({ mallow: text, mallow_username: text, drip: text, drip_username: text })
    .catch({ mallow: "", mallow_username: "", drip: "", drip_username: "" }),
  links: z.json().array().catch([]),
});

export type Profile = z.infer<typeof ProfileSchema>;

const documents = z.record(z.string(), z.json());

const ExportSchema = z.object({
  Profile: documents,
  Pro: documents,
  Roles: documents,
  Codes: documents,
  Referal: documents,
});

export const COLLECTIONS = ExportSchema.keyof().options;

export function parseFirestoreExport(exportText: string) {
  const parsed = ExportSchema.safeParse(JSON.parse(exportText));
  if (!parsed.success) throw new Error("This file is not a Firestore export", { cause: parsed.error });
  return parsed.data;
}
