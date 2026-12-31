import { DEFAULT_LINK_IMAGE, type EditorLink } from "@repo/contracts";

import type { LinkChanges } from "../hooks";
import { cropAspect } from "../utils/image-crop";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorPanelHeader } from "./editor-panel-header";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorLinkImageProps = { link: EditorLink; site: string; changes: LinkChanges };

export function EditorLinkImage({ link, site, changes }: EditorLinkImageProps) {
  const own = link.image && link.image !== DEFAULT_LINK_IMAGE ? [link.image] : [];

  return (
    <>
      <EditorPanelHeader title="Image" subtitle="Upload content image" />
      <EditorThumbnails
        images={own}
        site={site}
        isSaving={changes.isSaving}
        onRemove={() => window.confirm("Delete this image?") && changes.resetImage(link.id)}
      />
      <EditorImagePicker
        aspect={cropAspect(link.size)}
        isSaving={changes.isSaving}
        onPick={(file) => changes.setImage(link.id, file)}
      />
    </>
  );
}
