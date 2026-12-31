import type { FormEvent } from "react";

import { updateDesign } from "../api";
import { designBody } from "../utils/design-body";
import { type EditorSection, isImageSection } from "../utils/design-sections";
import { useSaving } from "./use-saving";

type DesignSaveOptions = { section: EditorSection; onChanged: (() => void) | undefined };

export function useDesignSave(pageId: string, { section, onChanged }: DesignSaveOptions) {
  const saving = useSaving(onChanged);

  return {
    ...saving,
    save: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isImageSection(section)) return;
      const body = designBody(section, new FormData(event.currentTarget));
      return saving.change(() => updateDesign(pageId, body));
    },
  };
}
