import { useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";

import { createLink, deleteLink, orderLinks, updateLink } from "../api";
import { linkBody } from "../utils/link-form";

const FAILED = "Something went wrong. Please try again.";

export function useLinkChanges(pageId: string) {
  const router = useRouter();
  const [failure, setFailure] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [isSaving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);

  const change = async (request: () => Promise<string | null>) => {
    setSaving(true);
    setFailure(await request().catch(() => FAILED));
    await router.invalidate();
    setVersion((current) => current + 1);
    setSaving(false);
  };

  return {
    failure,
    editing,
    isSaving,
    version,
    edit: setEditing,
    add: () =>
      change(async () => {
        const { addedId, failure: refused } = await createLink(pageId);
        setEditing(addedId);
        return refused;
      }),
    save: (linkId: string) => (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const body = linkBody(new FormData(event.currentTarget));
      return change(() => updateLink(pageId, linkId, body));
    },
    setHidden: (linkId: string, hidden: boolean) => change(() => updateLink(pageId, linkId, { hidden })),
    remove: (linkId: string) => change(() => deleteLink(pageId, linkId)),
    reorder: (order: string[]) => change(() => orderLinks(pageId, order)),
  };
}

export type LinkChanges = ReturnType<typeof useLinkChanges>;
