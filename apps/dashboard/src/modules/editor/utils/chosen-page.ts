import type { OwnPageListItem } from "@repo/contracts";

const KEY = "activeProfile";

type Store = Pick<Storage, "getItem" | "setItem">;

// -----
// The Page asked for in the address, else the one chosen on an earlier visit,
// else the primary one, which is listed first.
// -----
export function choosePage(pages: OwnPageListItem[], asked: string | undefined, store: Store) {
  const wanted = asked ?? store.getItem(KEY);
  const page = pages.find((own) => own.id === wanted) ?? pages[0];
  if (page) store.setItem(KEY, page.id);
  return page;
}
