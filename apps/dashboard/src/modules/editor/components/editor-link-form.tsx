import type { EditorLink, LinkSize, LinkType } from "@repo/contracts";
import { type FormEvent, useState } from "react";

import { localMoment } from "../utils/link-form";
import { EditorColorField } from "./editor-color-field";

type EditorLinkFormProps = {
  link: EditorLink;
  isSaving: boolean;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

const TYPES: [LinkType, string][] = [
  ["link", "Link"],
  ["text", "Text"],
  ["section", "Section"],
  ["mallow", "Mallow"],
];

const SIZES: [LinkSize, string][] = [
  [1, "Small square"],
  [2, "Half row"],
  [3, "Three quarter row"],
  [4, "Full row"],
  [12, "Small tall"],
  [22, "Half tall"],
  [32, "Three quarter tall"],
  [42, "Full tall"],
  [401, "Heading"],
];

export function EditorLinkForm({ link, isSaving, onSave, onCancel }: EditorLinkFormProps) {
  const [type, setType] = useState(link.type);
  const isSection = type === "section";

  return (
    <form className="editor-form" onSubmit={onSave}>
      <label>
        Type
        <select
          name="type"
          value={type}
          onChange={(event) => setType(TYPES[event.target.selectedIndex]?.[0] ?? "link")}
        >
          {TYPES.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {isSection ? null : (
        <label>
          Size
          <select name="size" defaultValue={link.size}>
            {SIZES.map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Label
        <input name="label" defaultValue={link.label} />
      </label>
      <EditorColorField label="Label colour" name="labelColor" initial={link.labelColor} />
      <label>
        Description
        <textarea name="description" defaultValue={link.description} rows={3} />
      </label>
      <EditorColorField label="Description colour" name="descriptionColor" initial={link.descriptionColor} />
      {isSection ? null : (
        <label>
          Link
          <input name="url" defaultValue={link.url} placeholder="https://" />
        </label>
      )}
      <label>
        Animation
        <select name="animation" defaultValue={link.animation}>
          <option value="none">None</option>
          <option value="heartbeat">Heartbeat</option>
        </select>
      </label>
      <label>
        Show from
        <input name="startsAt" type="datetime-local" defaultValue={localMoment(link.startsAt)} />
      </label>
      <label>
        Ends at
        <input name="endsAt" type="datetime-local" defaultValue={localMoment(link.endsAt)} />
      </label>
      <label className="editor-check">
        <input name="hidden" type="checkbox" defaultChecked={link.hidden} />
        Hide from my Page
      </label>
      <div className="editor-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving ..." : "Save"}
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
