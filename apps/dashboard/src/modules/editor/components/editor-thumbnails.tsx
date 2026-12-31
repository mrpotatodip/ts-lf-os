import { DashboardIcon } from "#/modules/dashboard";

import { useDragOrder } from "../hooks";

type EditorThumbnailsProps = {
  images: string[];
  site: string;
  isSaving: boolean;
  onRemove: (address: string, index: number) => void;
  onReorder?: (order: string[]) => void;
};

export function EditorThumbnails({ images, site, isSaving, onRemove, onReorder }: EditorThumbnailsProps) {
  const drag = useDragOrder(images, (order) => onReorder?.(order));

  return (
    <ul className="flex flex-wrap gap-2">
      {images.map((address, index) => (
        <li key={address} className="relative" {...(onReorder ? drag.itemProps(index) : undefined)}>
          <img
            src={new URL(address, site).href}
            alt={`${index + 1}`}
            className={`h-24 w-24 rounded-md object-cover ${onReorder ? "cursor-grab" : ""}`}
          />
          <button
            type="button"
            aria-label={`Delete image ${index + 1}`}
            className="tile-button absolute top-1 right-1"
            disabled={isSaving}
            onClick={() => onRemove(address, index)}
          >
            <DashboardIcon name="trash" />
          </button>
          {onReorder ? (
            <span className="flex justify-center gap-2">
              <button
                type="button"
                aria-label={`Move image ${index + 1} back`}
                className="sr-only focus:not-sr-only"
                onClick={() => drag.move(index, index - 1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label={`Move image ${index + 1} forward`}
                className="sr-only focus:not-sr-only"
                onClick={() => drag.move(index, index + 1)}
              >
                →
              </button>
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
