import type { OwnPageListItem, PageDesign } from "@repo/contracts";
import type { FormEvent } from "react";

import { updateDesign } from "../api";
import { useSaving } from "../hooks";
import { designBody } from "../utils/design-body";
import { type DesignSection, EditorDesignFields } from "./editor-design-fields";
import { EditorPreview } from "./editor-preview";
import { EditorSingleImage, type ImageSection } from "./editor-single-image";

type EditorDesignPanelProps = {
  section: DesignSection | ImageSection;
  page: OwnPageListItem;
  design: PageDesign;
};

const PRO_SECTIONS = new Set([
  "mallow",
  "drip",
  "logo",
  "favicon",
  "meta",
  "fontName",
  "fontAbout",
  "fontLink",
  "analytics",
]);

export function EditorDesignPanel({ section, page, design }: EditorDesignPanelProps) {
  const { failure, isSaving, version, change } = useSaving();
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = designBody(section, new FormData(event.currentTarget));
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
        ) : section === "background" || section === "logo" || section === "favicon" ? (
          <EditorSingleImage section={section} page={page} design={design} isSaving={isSaving} change={change} />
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
