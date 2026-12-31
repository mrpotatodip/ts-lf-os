import type { EditorLink } from "@repo/contracts";
import { Link } from "@tanstack/react-router";

import type { LinkChanges } from "../hooks";
import { EditorPanelHeader } from "./editor-panel-header";

type EditorLinkRemovalProps = { link: EditorLink; site: string; image: string | undefined; changes: LinkChanges };

export function EditorLinkRemoval({ link, site, image, changes }: EditorLinkRemovalProps) {
  return (
    <>
      {image ? (
        <>
          <EditorPanelHeader
            title="You are about to remove an image from a multi-image content"
            subtitle="This image will be removed from the list"
          />
          <img src={new URL(image, site).href} alt="The one to remove" className="w-40 rounded-md" />
        </>
      ) : (
        <EditorPanelHeader title="You are about to remove an item" subtitle="This item will be removed from the list" />
      )}
      <button
        type="button"
        className="button"
        disabled={changes.isSaving}
        onClick={() => (image ? changes.removeImage(link.id, image) : changes.remove(link.id))}
      >
        {changes.isSaving ? "Removing ..." : "Remove"}
      </button>
      <Link to="/db/content" className="cancel">
        Cancel
      </Link>
    </>
  );
}
