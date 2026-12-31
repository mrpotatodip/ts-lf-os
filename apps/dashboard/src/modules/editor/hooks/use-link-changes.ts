import { type FormEvent, useState } from "react";

import {
  addLinkImages,
  createLink,
  deleteLink,
  orderLinks,
  removeLinkImage,
  resetLinkImage,
  setLinkImage,
  updateLink,
} from "../api";
import { linkBody } from "../utils/link-form";
import { useSaving } from "./use-saving";

export function useLinkChanges(pageId: string) {
  const [editing, setEditing] = useState<string | null>(null);
  const { failure, isSaving, version, change } = useSaving();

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
    setImage: (linkId: string, file: File) => change(() => setLinkImage(pageId, linkId, file)),
    resetImage: (linkId: string) => change(() => resetLinkImage(pageId, linkId)),
    addImages: (linkId: string, files: File[]) => change(() => addLinkImages(pageId, linkId, files)),
    removeImage: (linkId: string, address: string) => change(() => removeLinkImage(pageId, linkId, address)),
  };
}

export type LinkChanges = ReturnType<typeof useLinkChanges>;
