import { and, eq, getTableColumns } from "drizzle-orm";

import { links } from "./schema/index.ts";

export type LinkKey = { readonly pageId: string; readonly linkId: string };

// -----
// What the editor reads of a Link.
// -----
const { pageId: _pageId, position: _position, ...editorColumns } = getTableColumns(links);

export { editorColumns };

export const linkMatching = ({ pageId, linkId }: LinkKey) => and(eq(links.pageId, pageId), eq(links.id, linkId));
