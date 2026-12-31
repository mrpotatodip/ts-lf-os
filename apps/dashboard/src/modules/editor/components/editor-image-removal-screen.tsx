import type { PageImageSlot } from "@repo/contracts";
import { getRouteApi, useNavigate } from "@tanstack/react-router";

import { DashboardWorkspace } from "#/modules/dashboard";

import { removePageImage } from "../api";
import { useSaving } from "../hooks";
import { EditorImageRemoval } from "./editor-image-removal";

const routes = {
  avatar: getRouteApi("/db/page/delete-avatar-multi"),
  cover: getRouteApi("/db/page/delete-cover-multi"),
};

const UPLOADS = { avatar: "/db/page/upload-avatar-multi", cover: "/db/page/upload-cover-multi" } as const;

type EditorImageRemovalScreenProps = { slot: PageImageSlot };

export function EditorImageRemovalScreen({ slot }: EditorImageRemovalScreenProps) {
  const { page, images } = routes[slot].useLoaderData();
  const { index } = routes[slot].useSearch();
  const navigate = useNavigate();
  const { failure, isSaving, version, change } = useSaving();

  if (!page) return <DashboardWorkspace section="page" />;

  const image = index === undefined ? undefined : images[slot][index];
  const back = () => navigate({ to: UPLOADS[slot], search: {} });
  const remove = async () => {
    if (!image) return;
    if (!(await change(() => removePageImage(page.id, slot, image)))) await back();
  };

  return (
    <DashboardWorkspace section="page" version={version}>
      {failure ? (
        <p className="error" role="alert">
          {failure}
        </p>
      ) : null}
      <EditorImageRemoval image={image} site={page.previewUrl} isSaving={isSaving} onRemove={remove} onCancel={back} />
    </DashboardWorkspace>
  );
}
