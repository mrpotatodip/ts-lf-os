import type { OwnPageListItem } from "@repo/contracts";

import { useAddPage } from "../hooks";
import { EditorProOnly } from "./editor-pro-only";

type EditorAddPageFormProps = { pages: OwnPageListItem[]; isPro: boolean };

export function EditorAddPageForm({ pages, isPro }: EditorAddPageFormProps) {
  const [main] = pages;
  const { addedId, failure, isSaving, add } = useAddPage(main?.id ?? "");

  if (!isPro) return <EditorProOnly />;

  return (
    <form className="form" onSubmit={add}>
      <p className="text-sm text-gray-500">The new Page starts as a copy of {main?.username}.</p>
      {failure ? (
        <p className="error" role="alert">
          {failure}
        </p>
      ) : null}
      {addedId ? (
        <output className="success">
          Awesome! profile successfully added.{" "}
          <a href={`/db?page=${addedId}`} className="underline">
            Click here to view profiles
          </a>
        </output>
      ) : null}
      <label>
        Profile Name
        <input name="username" autoComplete="off" required />
      </label>
      <button type="submit" className="button" disabled={isSaving}>
        {isSaving ? "Saving ..." : "Save"}
      </button>
    </form>
  );
}
