import type { EditorLink } from "@repo/contracts";
import { useNavigate } from "@tanstack/react-router";

import type { LinkChanges } from "../hooks";
import { cropAspect } from "../utils/image-crop";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorPanelHeader } from "./editor-panel-header";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorLinkMultiImageProps = { link: EditorLink; site: string; changes: LinkChanges };

export function EditorLinkMultiImage({ link, site, changes }: EditorLinkMultiImageProps) {
  const navigate = useNavigate();

  return (
    <>
      <EditorPanelHeader title="Multi Image" subtitle="Upload multiple content image" />
      <p className="text-sm text-gray-500">Re-arrange by dragging the images below</p>
      <EditorThumbnails
        images={link.images}
        site={site}
        isSaving={changes.isSaving}
        onReorder={(order) => changes.orderImages(link.id, order)}
        onRemove={(_, index) =>
          navigate({
            to: "/db/content/$action/$linkId",
            params: { action: "delete-multi", linkId: link.id },
            search: { index },
          })
        }
      />
      <EditorImagePicker
        aspect={cropAspect(link.size)}
        isSaving={changes.isSaving}
        onPick={(file) => changes.addImage(link.id, file)}
      />
    </>
  );
}
