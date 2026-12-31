import { getRouteApi } from "@tanstack/react-router";

import { EditorAddPageForm } from "./editor-add-page-form";
import { EditorPageHeader } from "./editor-page-header";

const route = getRouteApi("/db_/pro/add-profile");

export function EditorAddPageScreen() {
  const { pages, page, design } = route.useLoaderData();
  const navigate = route.useNavigate();

  return (
    <main className="editor">
      <EditorPageHeader
        title="New Page"
        pages={pages}
        page={page}
        onPick={(pageId) => navigate({ search: { page: pageId } })}
      />
      {page && design ? (
        <div className="editor-columns">
          <section className="editor-panel">
            <EditorAddPageForm key={page.id} page={page} isPro={design.isPro} />
          </section>
        </div>
      ) : (
        <p>You have no Page yet.</p>
      )}
    </main>
  );
}
