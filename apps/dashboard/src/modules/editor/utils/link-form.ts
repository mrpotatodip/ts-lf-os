import { LinkAnimationSchema, LinkSizeSchema, LinkTypeSchema, type UpdateLinkBody } from "@repo/contracts";

const SECTION_SIZE = 401;

const text = (fields: FormData, name: string) => String(fields.get(name) ?? "");

const moment = (local: string) => (local ? new Date(local).toISOString() : null);

export const linkBody = (fields: FormData): UpdateLinkBody => {
  const type = LinkTypeSchema.catch("link").parse(fields.get("type"));
  return {
    size: type === "section" ? SECTION_SIZE : LinkSizeSchema.catch(4).parse(Number(fields.get("size"))),
    type,
    label: text(fields, "label"),
    description: text(fields, "description"),
    url: text(fields, "url").trim(),
    labelColor: text(fields, "labelColor").trim(),
    descriptionColor: text(fields, "descriptionColor").trim(),
    animation: LinkAnimationSchema.catch("none").parse(fields.get("animation")),
    startsAt: moment(text(fields, "startsAt")),
    endsAt: moment(text(fields, "endsAt")),
    hidden: fields.has("hidden"),
  };
};

const two = (part: number) => String(part).padStart(2, "0");

export const localMoment = (value: string | null) => {
  if (!value) return "";
  const at = new Date(value);
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  return `${day}T${two(at.getHours())}:${two(at.getMinutes())}`;
};
