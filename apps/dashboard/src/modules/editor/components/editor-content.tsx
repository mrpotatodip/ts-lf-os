import type { EditorLink, OwnPageListItem } from "@repo/contracts";

import { DashboardWorkspace } from "#/modules/dashboard";

import { useLinkChanges } from "../hooks";
import type { LinkAction } from "../utils/link-actions";
import { EditorLinkAction } from "./editor-link-action";
import { EditorLinkList } from "./editor-link-list";

type EditorContentProps = {
  page: OwnPageListItem;
  links: EditorLink[];
  action?: LinkAction | undefined;
  linkId?: string | undefined;
  index?: number | undefined;
};

export function EditorContent({ page, links, action, linkId, index }: EditorContentProps) {
  const changes = useLinkChanges(page.id);

  return (
    <DashboardWorkspace
      section={null}
      version={changes.version}
      list={
        <>
          <button type="button" className="button sticky top-0 z-10" onClick={changes.add} disabled={changes.isSaving}>
            Add Item
          </button>
          {changes.failure ? (
            <p className="error" role="alert">
              {changes.failure}
            </p>
          ) : null}
          <EditorLinkList links={links} site={page.previewUrl} active={linkId} changes={changes} />
        </>
      }
    >
      {action ? (
        <EditorLinkAction
          key={`${action}-${linkId}`}
          action={action}
          link={links.find((link) => link.id === linkId)}
          index={index}
          site={page.previewUrl}
          changes={changes}
        />
      ) : null}
    </DashboardWorkspace>
  );
}
