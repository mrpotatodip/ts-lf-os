import type { EditorLink } from "@repo/contracts";
import { Link } from "@tanstack/react-router";

import { DashboardIcon } from "#/modules/dashboard";

import { type LinkChanges, useDragOrder } from "../hooks";
import type { LinkAction } from "../utils/link-actions";

type EditorLinkListProps = { links: EditorLink[]; site: string; active: string | undefined; changes: LinkChanges };

type TileActionProps = { action: LinkAction; linkId: string; label: string };

const ICONS = {
  settings: "pencil",
  graphics: "picture",
  "graphics-multi": "pictures",
  delete: "trash",
  "delete-multi": "trash",
} as const;

function TileAction({ action, linkId, label }: TileActionProps) {
  return (
    <Link to="/db/content/$action/$linkId" params={{ action, linkId }} aria-label={label} className="tile-button">
      <DashboardIcon name={ICONS[action]} />
    </Link>
  );
}

export function EditorLinkList({ links, site, active, changes }: EditorLinkListProps) {
  const drag = useDragOrder(
    links.map((link) => link.id),
    changes.reorder,
  );

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link, index) => {
        const name = link.label || link.description || "(no label)";
        const image = link.images[0] ?? link.image;
        const picture = image ? new URL(image, site).href : null;
        return (
          <li
            key={link.id}
            {...drag.itemProps(index)}
            style={{
              backgroundImage: picture
                ? `linear-gradient(rgba(233,233,239,0.3), rgba(233,233,239,0.4)), url("${picture}")`
                : undefined,
            }}
            className={`group relative flex shrink-0 cursor-grab items-start rounded-md bg-gray-200/60 bg-cover bg-center px-2 py-3 hover:h-[80px] ${link.id === active ? "h-[80px] border-2 border-gray-600" : "h-[70px]"}`}
          >
            <span
              className={`min-w-0 truncate rounded bg-white/70 px-1 text-sm ${link.hidden ? "line-through opacity-50" : ""}`}
            >
              {name}
            </span>
            <div className="absolute right-2 bottom-2 flex gap-1 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
              <TileAction action="settings" linkId={link.id} label={`Edit ${name}`} />
              {link.type === "section" ? null : (
                <>
                  <TileAction action="graphics-multi" linkId={link.id} label={`Several images of ${name}`} />
                  {link.images.length > 0 ? null : (
                    <TileAction action="graphics" linkId={link.id} label={`Image of ${name}`} />
                  )}
                </>
              )}
              <TileAction action="delete" linkId={link.id} label={`Delete ${name}`} />
              <button
                type="button"
                aria-label={`Move ${name} up`}
                className="sr-only focus:not-sr-only"
                onClick={() => drag.move(index, index - 1)}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${name} down`}
                className="sr-only focus:not-sr-only"
                onClick={() => drag.move(index, index + 1)}
              >
                ↓
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
