import type { OwnPageListItem, PageDesign } from "@repo/contracts";

import { removeBackgroundImage, removeBrandImage, setBackgroundImage, setBrandImage } from "../api";
import type { ImageSection } from "../utils/design-sections";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorSingleImageProps = {
  section: ImageSection;
  page: OwnPageListItem;
  design: PageDesign;
  isSaving: boolean;
  change: (request: () => Promise<string | null>) => Promise<string | null>;
};

export function EditorSingleImage({ section, page, design, isSaving, change }: EditorSingleImageProps) {
  const image = { background: design.backgroundImage, logo: design.logoImage, favicon: design.faviconImage }[section];
  const remove = () => (section === "background" ? removeBackgroundImage(page.id) : removeBrandImage(page.id, section));
  const set = (file: File) =>
    section === "background" ? setBackgroundImage(page.id, file) : setBrandImage(page.id, section, file);

  return (
    <>
      <EditorThumbnails
        images={image ? [image] : []}
        site={page.previewUrl}
        isSaving={isSaving}
        onRemove={() => window.confirm("Delete this image?") && change(remove)}
      />
      <EditorImagePicker aspect={1} isSaving={isSaving} onPick={(file) => change(() => set(file))} />
    </>
  );
}
