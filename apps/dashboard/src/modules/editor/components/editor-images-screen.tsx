import type { PageImageSlot } from "@repo/contracts";
import { getRouteApi } from "@tanstack/react-router";

import { EditorPageHeader } from "./editor-page-header";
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
      <EditorPageHeader
        title={TITLES[slot]}
        pages={pages}
        page={page}
        onPick={(pageId) => navigate({ search: { page: pageId } })}
      />
      {page ? (
        <EditorPageImages key={`${page.id}-${slot}`} page={page} slot={slot} images={images[slot]} />
      ) : (
        <p>You have no Page yet.</p>
      )}
    </main>
  );
}
