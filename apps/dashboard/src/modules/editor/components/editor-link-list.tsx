import type { EditorLink } from "@repo/contracts";
import { useState } from "react";

import type { LinkChanges } from "../hooks";
import { moveItem } from "../utils/move-item";
import { EditorLinkForm } from "./editor-link-form";
import { EditorLinkImages } from "./editor-link-images";

type EditorLinkListProps = { links: EditorLink[]; site: string; changes: LinkChanges };

export function EditorLinkList({ links, site, changes }: EditorLinkListProps) {
  const [dragged, setDragged] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const ids = links.map((link) => link.id);
    const order = moveItem(ids, from, to);
    if (order !== ids) changes.reorder(order);
  };
  const drop = (at: number) => {
    if (dragged !== null) move(dragged, at);
    setDragged(null);
  };

  return (
    <ul className="editor-list">
      {links.map((link, index) => {
        const name = link.label || link.description || "(no label)";
        const image = link.images[0] ?? link.image;
        return (
          <li key={link.id}>
            <div className="editor-row">
              <button
                type="button"
                className="editor-name"
                draggable
                onDragStart={() => setDragged(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => drop(index)}
                onClick={() => changes.edit(link.id)}
              >
                {image ? <img src={new URL(image, site).href} alt="" /> : null}
                <span className={link.hidden ? "editor-hidden" : ""}>{name}</span>
              </button>
              <button type="button" aria-label={`Move ${name} up`} onClick={() => move(index, index - 1)}>
                ↑
              </button>
              <button type="button" aria-label={`Move ${name} down`} onClick={() => move(index, index + 1)}>
                ↓
              </button>
              <button type="button" onClick={() => changes.setHidden(link.id, !link.hidden)}>
                {link.hidden ? "Show" : "Hide"}
              </button>
              <button type="button" onClick={() => window.confirm(`Delete ${name}?`) && changes.remove(link.id)}>
                Delete
              </button>
            </div>
            {changes.editing === link.id ? (
              <>
                {link.type === "section" ? null : <EditorLinkImages link={link} site={site} changes={changes} />}
                <EditorLinkForm
                  key={JSON.stringify({ ...link, image: "", images: [] })}
                  link={link}
                  isSaving={changes.isSaving}
                  onSave={changes.save(link.id)}
                  onCancel={() => changes.edit(null)}
                />
              </>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
