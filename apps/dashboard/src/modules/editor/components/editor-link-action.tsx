import type { EditorLink } from "@repo/contracts";
import { Link } from "@tanstack/react-router";

import type { LinkChanges } from "../hooks";
import type { LinkAction } from "../utils/link-actions";
import { EditorLinkForm } from "./editor-link-form";
import { EditorLinkImage } from "./editor-link-image";
import { EditorLinkMultiImage } from "./editor-link-multi-image";
import { EditorLinkRemoval } from "./editor-link-removal";
import { EditorPanelHeader } from "./editor-panel-header";

type EditorLinkActionProps = {
  action: LinkAction;
  link: EditorLink | undefined;
  index: number | undefined;
  site: string;
  changes: LinkChanges;
};

export function EditorLinkAction({ action, link, index, site, changes }: EditorLinkActionProps) {
  const image = index === undefined ? undefined : link?.images[index];
  if (!link || (action === "delete-multi" && !image)) return <p>The item is no longer available</p>;

  switch (action) {
    case "settings":
      return (
        <>
          <EditorPanelHeader title="Content" subtitle="Content settings and details" />
          <EditorLinkForm
            key={JSON.stringify({ ...link, image: "", images: [] })}
            link={link}
            isSaving={changes.isSaving}
            onSave={changes.save(link.id)}
          />
          <Link to="/db/content" className="cancel">
            Cancel
          </Link>
        </>
      );
    case "graphics":
      return <EditorLinkImage link={link} site={site} changes={changes} />;
    case "graphics-multi":
      return <EditorLinkMultiImage link={link} site={site} changes={changes} />;
    case "delete":
      return <EditorLinkRemoval link={link} site={site} image={undefined} changes={changes} />;
    case "delete-multi":
      return <EditorLinkRemoval link={link} site={site} image={image} changes={changes} />;
  }
}
