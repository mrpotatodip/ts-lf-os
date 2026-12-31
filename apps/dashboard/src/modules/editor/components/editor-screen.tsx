import { getRouteApi } from "@tanstack/react-router";

import { EditorContent } from "./editor-content";

const route = getRouteApi("/db_/content");

export function EditorScreen() {
  const { pages, page, links } = route.useLoaderData();
  const navigate = route.useNavigate();

  return (
    <main className="editor">
      <header>
        <a href="/db">Dashboard</a>
        <h1>Content</h1>
        {pages.length > 1 ? (
          <select
            aria-label="Page"
            value={page?.id}
            onChange={(event) => navigate({ search: { page: event.target.value } })}
          >
            {pages.map((own) => (
              <option key={own.id} value={own.id}>
                {own.username}
              </option>
            ))}
          </select>
        ) : null}
      </header>
      {page ? <EditorContent key={page.id} page={page} links={links} /> : <p>You have no Page yet.</p>}
    </main>
  );
}
