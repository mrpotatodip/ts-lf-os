import { getRouteApi } from "@tanstack/react-router";

import { EditorContent } from "./editor-content";
import { EditorPageHeader } from "./editor-page-header";

const route = getRouteApi("/db_/content");

export function EditorScreen() {
  const { pages, page, links } = route.useLoaderData();
  const navigate = route.useNavigate();

  return (
    <main className="editor">
      <EditorPageHeader
        title="Content"
        pages={pages}
        page={page}
        onPick={(pageId) => navigate({ search: { page: pageId } })}
      />
      {page ? <EditorContent key={page.id} page={page} links={links} /> : <p>You have no Page yet.</p>}
    </main>
  );
}
