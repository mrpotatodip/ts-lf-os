import type { OwnPageListItem, PageImageSlot } from "@repo/contracts";

import { DashboardWorkspace } from "#/modules/dashboard";

import { addPageImages, removePageImage } from "../api";
import { useSaving } from "../hooks";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorPanelHeader } from "./editor-panel-header";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorPageImagesProps = { page: OwnPageListItem; slot: PageImageSlot; images: string[] };

const SLOTS = {
  avatar: {
    title: "Multi Avatar",
    subtitle: "Upload multiple avatar image",
    hint: "Avatars are randomly loaded in each page load.",
    aspect: 1,
  },
  cover: { title: "Multi Cover", subtitle: "Upload multiple cover image", hint: "", aspect: 4 },
};

export function EditorPageImages({ page, slot, images }: EditorPageImagesProps) {
  const { failure, isSaving, version, change } = useSaving();
  const { title, subtitle, hint, aspect } = SLOTS[slot];

  return (
    <DashboardWorkspace section="page" version={version}>
      <EditorPanelHeader title={title} subtitle={subtitle} />
      {hint ? <p className="text-sm text-gray-500">{hint}</p> : null}
      {failure ? (
        <p className="error" role="alert">
          {failure}
        </p>
      ) : null}
      <EditorThumbnails
        images={images}
        site={page.previewUrl}
        isSaving={isSaving}
        onRemove={(address) =>
          window.confirm("Delete this image?") && change(() => removePageImage(page.id, slot, address))
        }
      />
      <EditorImagePicker
        aspect={aspect}
        isSaving={isSaving}
        onPick={(file) => change(() => addPageImages(page.id, slot, [file]))}
      />
    </DashboardWorkspace>
  );
}
