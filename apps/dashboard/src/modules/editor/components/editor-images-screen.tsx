import type { PageImageSlot } from "@repo/contracts";
import { getRouteApi } from "@tanstack/react-router";

import { DashboardWorkspace } from "#/modules/dashboard";

import { EditorPageImages } from "./editor-page-images";

const routes = {
  avatar: getRouteApi("/db/page/upload-avatar-multi"),
  cover: getRouteApi("/db/page/upload-cover-multi"),
};

type EditorImagesScreenProps = { slot: PageImageSlot };

export function EditorImagesScreen({ slot }: EditorImagesScreenProps) {
  const { page, images } = routes[slot].useLoaderData();

  return page ? (
    <EditorPageImages key={`${page.id}-${slot}`} page={page} slot={slot} images={images[slot]} />
  ) : (
    <DashboardWorkspace section="page" />
  );
}
