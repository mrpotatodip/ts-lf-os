import { useNavigate } from "@tanstack/react-router";
import type { FormEvent } from "react";

import {
  addLinkImages,
  createLink,
  deleteLink,
  orderLinkImages,
  orderLinks,
  removeLinkImage,
  resetLinkImage,
  setLinkImage,
  updateLink,
} from "../api";
import { linkBody } from "../utils/link-form";
import { useSaving } from "./use-saving";

export function useLinkChanges(pageId: string) {
  const navigate = useNavigate();
  const { failure, isSaving, version, change } = useSaving();

  return {
    failure,
    isSaving,
    version,
    add: async () => {
      const added: string[] = [];
      await change(async () => {
        const { addedId, failure: refused } = await createLink(pageId);
        if (addedId) added.push(addedId);
        return refused;
      });
      const [linkId] = added;
      if (linkId) await navigate({ to: "/db/content/$action/$linkId", params: { action: "settings", linkId } });
    },
    save: (linkId: string) => (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const body = linkBody(new FormData(event.currentTarget));
      return change(() => updateLink(pageId, linkId, body));
    },
    remove: async (linkId: string) => {
      const refused = await change(() => deleteLink(pageId, linkId));
      if (!refused) await navigate({ to: "/db/content" });
    },
    reorder: (order: string[]) => change(() => orderLinks(pageId, order)),
    setImage: (linkId: string, file: File) => change(() => setLinkImage(pageId, linkId, file)),
    resetImage: (linkId: string) => change(() => resetLinkImage(pageId, linkId)),
    addImage: (linkId: string, file: File) => change(() => addLinkImages(pageId, linkId, [file])),
    orderImages: (linkId: string, order: string[]) => change(() => orderLinkImages(pageId, linkId, order)),
    removeImage: async (linkId: string, address: string) => {
      const refused = await change(() => removeLinkImage(pageId, linkId, address));
      if (!refused) await navigate({ to: "/db/content/$action/$linkId", params: { action: "graphics-multi", linkId } });
    },
  };
}

export type LinkChanges = ReturnType<typeof useLinkChanges>;
