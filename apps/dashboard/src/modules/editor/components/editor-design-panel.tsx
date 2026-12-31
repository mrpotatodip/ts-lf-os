import type { OwnPageListItem, PageDesign } from "@repo/contracts";

import { useDesignSave } from "../hooks";
import { DESIGN_SECTIONS, type EditorSection, isImageSection } from "../utils/design-sections";
import { EditorDesignFields } from "./editor-design-fields";
import { EditorPanelHeader } from "./editor-panel-header";
import { EditorProOnly } from "./editor-pro-only";
import { EditorSingleImage } from "./editor-single-image";

type EditorDesignPanelProps = {
  section: EditorSection;
  page: OwnPageListItem;
  design: PageDesign;
  onChanged?: () => void;
};

export function EditorDesignPanel({ section, page, design, onChanged }: EditorDesignPanelProps) {
  const { failure, isSaving, change, save } = useDesignSave(page.id, { section, onChanged });
  const { title, subtitle, isPro } = DESIGN_SECTIONS[section];

  return (
    <>
      <EditorPanelHeader title={title} subtitle={subtitle} />
      {failure ? (
        <p className="error" role="alert">
          {failure}
        </p>
      ) : null}
      {isPro && !design.isPro ? (
        <EditorProOnly />
      ) : isImageSection(section) ? (
        <EditorSingleImage section={section} page={page} design={design} isSaving={isSaving} change={change} />
      ) : (
        <form className="form" key={JSON.stringify(design)} onSubmit={save}>
          <EditorDesignFields section={section} design={design} />
          <button type="submit" className="button" disabled={isSaving}>
            {isSaving ? "Saving ..." : "Save"}
          </button>
        </form>
      )}
    </>
  );
}
