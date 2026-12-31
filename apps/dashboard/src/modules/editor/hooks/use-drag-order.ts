import { useState } from "react";

import { moveItem } from "../utils/move-item";

export function useDragOrder(items: string[], reorder: (order: string[]) => void) {
  const [dragged, setDragged] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const order = moveItem(items, from, to);
    if (order !== items) reorder(order);
  };

  return {
    move,
    itemProps: (index: number) => ({
      draggable: true,
      onDragStart: () => setDragged(index),
      onDragOver: (event: { preventDefault: () => void }) => event.preventDefault(),
      onDrop: () => {
        if (dragged !== null) move(dragged, index);
        setDragged(null);
      },
    }),
  };
}
