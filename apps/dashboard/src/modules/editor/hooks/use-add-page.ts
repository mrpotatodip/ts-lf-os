import { type FormEvent, useState } from "react";

import { copyPage } from "../api";
import { useSaving } from "./use-saving";

export function useAddPage(sourcePageId: string) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const { failure, isSaving, change } = useSaving();

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = String(new FormData(event.currentTarget).get("username"));
    setAddedId(null);
    return change(async () => {
      const { addedId: added, failure: refused } = await copyPage(sourcePageId, username);
      setAddedId(added);
      return refused;
    });
  };

  return { addedId, failure, isSaving, add };
}
