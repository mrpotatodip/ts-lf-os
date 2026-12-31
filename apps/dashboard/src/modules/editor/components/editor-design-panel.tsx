import type { OwnPageListItem, PageDesign } from "@repo/contracts";
import type { FormEvent } from "react";

import { removeBackgroundImage, setBackgroundImage, updateDesign } from "../api";
import { useSaving } from "../hooks";
import { formBody } from "../utils/form-body";
import { type DesignSection, EditorDesignFields } from "./editor-design-fields";
import { EditorImagePicker } from "./editor-image-picker";
import { EditorPreview } from "./editor-preview";
import { EditorThumbnails } from "./editor-thumbnails";

type EditorDesignPanelProps = {
  section: DesignSection | "background";
  page: OwnPageListItem;
  design: PageDesign;
};

const PRO_SECTIONS = new Set(["mallow", "drip"]);

export function EditorDesignPanel({ section, page, design }: EditorDesignPanelProps) {
  const { failure, isSaving, version, change } = useSaving();
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = formBody(new FormData(event.currentTarget));
    return change(() => updateDesign(page.id, body));
  };

  return (
    <div className="editor-columns">
      <section className="editor-panel">
        {failure ? (
          <p className="editor-error" role="alert">
            {failure}
          </p>
        ) : null}
        {PRO_SECTIONS.has(section) && !design.isPro ? (
          <p>
            You need a{" "}
            <a href="https://www.patreon.com/lynkfire" target="_blank" rel="noreferrer">
              Pro Account
            </a>{" "}
            to use this feature.
          </p>
        ) : section === "background" ? (
          <>
            <EditorThumbnails
              images={design.backgroundImage ? [design.backgroundImage] : []}
              site={page.previewUrl}
              isSaving={isSaving}
              onRemove={() => change(() => removeBackgroundImage(page.id))}
            />
            <EditorImagePicker
              label="Upload Image"
              isSaving={isSaving}
              onPick={([file]) => file && change(() => setBackgroundImage(page.id, file))}
            />
          </>
        ) : (
          <form className="editor-form" key={JSON.stringify(design)} onSubmit={save}>
            <EditorDesignFields section={section} design={design} />
            <div className="editor-actions">
              <button type="submit" disabled={isSaving}>
                {isSaving ? "Saving ..." : "Save"}
              </button>
            </div>
          </form>
        )}
      </section>
      <EditorPreview address={page.previewUrl} version={version} />
    </div>
  );
}
