import { LinkAnimationSchema, LinkTypeSchema } from "@repo/contracts";
import type { ImportedLink } from "@repo/db";
import { z } from "zod";

import type { Profile } from "./firestore-export.ts";
import { readAddress } from "./link-address.ts";

const text = z.string().catch("");

const LinkRecordSchema = z.object({
  cols: z.coerce.number().int().catch(4),
  link_type: z.string().min(1).catch("link"),
  label: text,
  description: text,
  image: text,
  images: z.string().array().catch([]),
  link: text,
  label_color: text,
  description_color: text,
  link_animation: z.string().min(1).catch("none"),
  startsAt: text,
  endsAt: text,
});

const momentOf = (stored: string) => {
  const moment = new Date(stored);
  return stored && !Number.isNaN(moment.getTime()) ? moment : null;
};

export function linkFields(record: Profile["links"][number]) {
  const link = LinkRecordSchema.parse(record);
  const address = readAddress(link.link);
  const type = LinkTypeSchema.safeParse(link.link_type);
  const animation = LinkAnimationSchema.safeParse(link.link_animation);
  const fields: ImportedLink = {
    size: link.cols,
    type: type.data ?? "link",
    label: link.label,
    description: link.description,
    image: link.image,
    images: link.images,
    url: address.url,
    labelColor: link.label_color,
    descriptionColor: link.description_color,
    animation: animation.data ?? "none",
    startsAt: momentOf(link.startsAt),
    endsAt: momentOf(link.endsAt),
    // -----
    // The current Page shows every Link, whatever its `online` field says.
    // -----
    hidden: false,
  };
  const unreadableTimes = [link.startsAt, link.endsAt].filter((time) => time && !momentOf(time));
  const remarks = [
    ...(type.success ? [] : [`unknown type "${link.link_type}" moved as "link"`]),
    ...(animation.success ? [] : [`unknown animation "${link.link_animation}" moved as "none"`]),
    ...unreadableTimes.map((time) => `unreadable time "${time}" left empty`),
  ];
  return { fields, stored: link.link, address, remarks };
}
