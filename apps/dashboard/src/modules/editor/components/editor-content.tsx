import type { EditorLink, OwnPageListItem } from "@repo/contracts";

import { useLinkChanges } from "../hooks";
import { EditorLinkList } from "./editor-link-list";
import { EditorPreview } from "./editor-preview";

type EditorContentProps = { page: OwnPageListItem; links: EditorLink[] };

export function EditorContent({ page, links }: EditorContentProps) {
  const changes = useLinkChanges(page.id);

  return (
    <div className="editor-columns">
      <section className="editor-panel">
        <button type="button" onClick={changes.add} disabled={changes.isSaving}>
          Add Item
        </button>
        {changes.failure ? (
          <p className="editor-error" role="alert">
            {changes.failure}
          </p>
        ) : null}
        <EditorLinkList links={links} site={page.previewUrl} changes={changes} />
      </section>
      <EditorPreview address={page.previewUrl} version={changes.version} />
    </div>
  );
}
