import type { EditorLink, LinkSize, LinkType } from "@repo/contracts";
import { type FormEvent, useState } from "react";

import { localMoment } from "../utils/link-form";
import { EditorColorField } from "./editor-color-field";

type EditorLinkFormProps = {
  link: EditorLink;
  isSaving: boolean;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
};

const TYPES: [LinkType, string][] = [
  ["link", "Link"],
  ["popup", "Popup"],
  ["youtube", "YouTube"],
  ["text", "Text"],
  ["featured", "Featured"],
  ["section", "Section"],
  ["mallow", "Mallow"],
];

const SIZES: [LinkSize, string, string][] = [
  [1, "Small square", "h-[20px] w-[20px]"],
  [2, "Half row", "h-[20px] w-[30px]"],
  [3, "Three quarter row", "h-[20px] w-[40px]"],
  [4, "Full row", "h-[20px] w-[50px]"],
  [12, "Small tall", "h-[30px] w-[20px]"],
  [22, "Half tall", "h-[30px] w-[30px]"],
  [32, "Three quarter tall", "h-[30px] w-[40px]"],
  [42, "Full tall", "h-[30px] w-[50px]"],
  [401, "Heading", "h-[10px] w-[50px]"],
];

export function EditorLinkForm({ link, isSaving, onSave }: EditorLinkFormProps) {
  const [type, setType] = useState(link.type);
  const isSection = type === "section";

  return (
    <form className="form" onSubmit={onSave}>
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
        <fieldset>
          <legend className="tracking-wider">Size</legend>
          <div className="flex flex-wrap items-end gap-2 pt-1">
            {SIZES.map(([value, name, box]) => (
              <label key={value} title={name}>
                <input
                  type="radio"
                  name="size"
                  value={value}
                  defaultChecked={value === link.size}
                  aria-label={name}
                  className="peer sr-only"
                />
                <span
                  className={`block cursor-pointer rounded-sm bg-gray-400 peer-checked:bg-purple-600 peer-focus-visible:ring-2 ${box}`}
                />
              </label>
            ))}
          </div>
        </fieldset>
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
          {link.animation === "flash" ? <option value="flash">Flash</option> : null}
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
      <label className="check">
        <input name="hidden" type="checkbox" defaultChecked={link.hidden} />
        Hide from my Page
      </label>
      <button type="submit" className="button" disabled={isSaving}>
        {isSaving ? "Saving ..." : "Save"}
      </button>
    </form>
  );
}
