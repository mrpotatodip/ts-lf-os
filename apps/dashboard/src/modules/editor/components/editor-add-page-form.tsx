import type { OwnPageListItem } from "@repo/contracts";

import { useAddPage } from "../hooks";
import { EditorProOnly } from "./editor-pro-only";

type EditorAddPageFormProps = { page: OwnPageListItem; isPro: boolean };

export function EditorAddPageForm({ page, isPro }: EditorAddPageFormProps) {
  const { addedId, failure, isSaving, add } = useAddPage(page.id);

  if (!isPro) return <EditorProOnly />;

  return (
    <form className="editor-form" onSubmit={add}>
      <p>The new Page starts as a copy of {page.username}.</p>
      {failure ? (
        <p className="editor-error" role="alert">
          {failure}
        </p>
      ) : null}
      {addedId ? (
        <output>
          Awesome! Page successfully added. <a href={`/db/content?page=${addedId}`}>Edit the new Page</a>
        </output>
      ) : null}
      <label>
        Page Name
        <input name="username" autoComplete="off" required />
      </label>
      <div className="editor-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving ..." : "Save"}
        </button>
      </div>
    </form>
  );
}
