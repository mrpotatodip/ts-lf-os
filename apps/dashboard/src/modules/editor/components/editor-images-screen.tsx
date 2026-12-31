import type { PageImageSlot } from "@repo/contracts";
import { getRouteApi } from "@tanstack/react-router";

import { EditorPageImages } from "./editor-page-images";

const routes = {
  avatar: getRouteApi("/db_/page/upload-avatar-multi"),
  cover: getRouteApi("/db_/page/upload-cover-multi"),
};

const TITLES = { avatar: "Avatar", cover: "Cover" };

type EditorImagesScreenProps = { slot: PageImageSlot };

export function EditorImagesScreen({ slot }: EditorImagesScreenProps) {
  const { pages, page, images } = routes[slot].useLoaderData();
  const navigate = routes[slot].useNavigate();

  return (
    <main className="editor">
      <header>
        <a href="/db">Dashboard</a>
        <h1>{TITLES[slot]}</h1>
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
      {page ? (
        <EditorPageImages key={`${page.id}-${slot}`} page={page} slot={slot} images={images[slot]} />
      ) : (
        <p>You have no Page yet.</p>
      )}
    </main>
  );
}
