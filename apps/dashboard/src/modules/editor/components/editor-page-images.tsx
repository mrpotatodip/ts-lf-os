import type { OwnPageListItem, PageImageSlot } from "@repo/contracts";

import { addPageImages, removePageImage } from "../api";
import { useSaving } from "../hooks";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorPreview } from "./editor-preview";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorPageImagesProps = { page: OwnPageListItem; slot: PageImageSlot; images: string[] };

const HINTS = { avatar: "Avatars are randomly loaded in each page load.", cover: "" };

export function EditorPageImages({ page, slot, images }: EditorPageImagesProps) {
  const { failure, isSaving, version, change } = useSaving();

  return (
    <div className="editor-columns">
      <section className="editor-panel">
        {HINTS[slot] ? <p>{HINTS[slot]}</p> : null}
        {failure ? (
          <p className="editor-error" role="alert">
            {failure}
          </p>
        ) : null}
        <EditorThumbnails
          images={images}
          site={page.previewUrl}
          isSaving={isSaving}
          onRemove={(address) => change(() => removePageImage(page.id, slot, address))}
        />
        <EditorImagePicker
          label="Upload Image"
          multiple
          isSaving={isSaving}
          onPick={(files) => change(() => addPageImages(page.id, slot, files))}
        />
      </section>
      <EditorPreview address={page.previewUrl} version={version} />
    </div>
  );
}
