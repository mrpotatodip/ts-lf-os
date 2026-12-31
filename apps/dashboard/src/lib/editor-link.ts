import { type EditorLink, EditorLinkSchema } from "@repo/contracts";
import type { readEditorLinks } from "@repo/db";

type StoredLink = Awaited<ReturnType<typeof readEditorLinks>>[number];

export const editorLink = (stored: StoredLink): EditorLink =>
  EditorLinkSchema.parse({
    ...stored,
    startsAt: stored.startsAt?.toISOString() ?? null,
    endsAt: stored.endsAt?.toISOString() ?? null,
  });
