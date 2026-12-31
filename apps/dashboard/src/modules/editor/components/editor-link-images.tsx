import { DEFAULT_LINK_IMAGE, type EditorLink } from "@repo/contracts";

import type { LinkChanges } from "../hooks";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorLinkImagesProps = { link: EditorLink; site: string; changes: LinkChanges };

export function EditorLinkImages({ link, site, changes }: EditorLinkImagesProps) {
  const own = link.image && link.image !== DEFAULT_LINK_IMAGE ? [link.image] : [];

  return (
    <div className="editor-images">
      {link.images.length > 0 ? null : (
        <>
          <EditorThumbnails
            images={own}
            site={site}
            isSaving={changes.isSaving}
            onRemove={() => changes.resetImage(link.id)}
          />
          <EditorImagePicker
            label="Upload image"
            isSaving={changes.isSaving}
            onPick={(files) => files[0] && changes.setImage(link.id, files[0])}
          />
        </>
      )}
      <EditorThumbnails
        images={link.images}
        site={site}
        isSaving={changes.isSaving}
        onRemove={(address) => changes.removeImage(link.id, address)}
      />
      <EditorImagePicker
        label="Upload several images"
        multiple
        isSaving={changes.isSaving}
        onPick={(files) => changes.addImages(link.id, files)}
      />
    </div>
  );
}
