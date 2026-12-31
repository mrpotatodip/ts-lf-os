import { z } from "zod";

import { LinkAnimationSchema, LinkColorSchema, LinkUrlSchema } from "../page/dto.ts";

export const OwnPageListItemSchema = z.object({ id: z.string(), username: z.string(), previewUrl: z.url() });

export const LinkSizeSchema = z.literal([1, 2, 3, 4, 12, 22, 32, 42, 401]);

// -----
// `popup`, `youtube` and `featured` are drawn as `link` is, as the current Page draws them.
// -----
export const LinkTypeSchema = z.enum(["link", "popup", "youtube", "text", "featured", "section", "mallow"]);

const LinkMomentSchema = z.iso.datetime().nullable();

export const LinkFieldsSchema = z.object({
  size: LinkSizeSchema,
  type: LinkTypeSchema,
  label: z.string(),
  description: z.string(),
  url: LinkUrlSchema.or(z.literal("")),
  labelColor: LinkColorSchema.or(z.literal("")),
  descriptionColor: LinkColorSchema.or(z.literal("")),
  animation: LinkAnimationSchema,
  startsAt: LinkMomentSchema,
  endsAt: LinkMomentSchema,
  hidden: z.boolean(),
});

const endsAfterStart = ({
  startsAt,
  endsAt,
}: {
  startsAt?: string | null | undefined;
  endsAt?: string | null | undefined;
}) => !startsAt || !endsAt || Date.parse(endsAt) > Date.parse(startsAt);

const SCHEDULE_ORDER = { message: "The end time must be after the start time" };

export const CreateLinkBodySchema = LinkFieldsSchema.partial().refine(endsAfterStart, SCHEDULE_ORDER);

export const UpdateLinkBodySchema = LinkFieldsSchema.partial().refine(endsAfterStart, SCHEDULE_ORDER);

export const OrderLinksBodySchema = z.object({ order: z.uuid().array() });

export const EditorLinkSchema = z.object({
  id: z.string(),
  image: z.string(),
  images: z.string().array(),
  size: LinkSizeSchema.catch(4),
  type: LinkTypeSchema.catch("link"),
  label: z.string(),
  description: z.string(),
  url: z.string(),
  labelColor: z.string(),
  descriptionColor: z.string(),
  animation: LinkAnimationSchema.catch("none"),
  startsAt: LinkMomentSchema,
  endsAt: LinkMomentSchema,
  hidden: z.boolean(),
});

export type OwnPageListItem = z.infer<typeof OwnPageListItemSchema>;
export type LinkSize = z.infer<typeof LinkSizeSchema>;
export type LinkType = z.infer<typeof LinkTypeSchema>;
export type LinkFields = z.infer<typeof LinkFieldsSchema>;
export type CreateLinkBody = z.infer<typeof CreateLinkBodySchema>;
export type UpdateLinkBody = z.infer<typeof UpdateLinkBodySchema>;
export type OrderLinksBody = z.infer<typeof OrderLinksBodySchema>;
export type EditorLink = z.infer<typeof EditorLinkSchema>;
