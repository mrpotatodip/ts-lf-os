import { type CreateLinkBody, type EditorLink, EditorLinkSchema } from "@repo/contracts";
import type { LinkChange, readEditorLinks } from "@repo/db";

type StoredLink = Awaited<ReturnType<typeof readEditorLinks>>[number];

export const editorLink = (stored: StoredLink): EditorLink =>
  EditorLinkSchema.parse({
    ...stored,
    startsAt: stored.startsAt?.toISOString() ?? null,
    endsAt: stored.endsAt?.toISOString() ?? null,
  });

const moment = (value: string | null | undefined) => {
  if (value === undefined) return undefined;
  return value === null ? null : new Date(value);
};

export const storedChange = ({ startsAt, endsAt, ...fields }: CreateLinkBody) => {
  // SAFETY: a parsed body holds no key with an `undefined` value, and `moment` adds none that drizzle would write.
  return { ...fields, startsAt: moment(startsAt), endsAt: moment(endsAt) } as LinkChange;
};
