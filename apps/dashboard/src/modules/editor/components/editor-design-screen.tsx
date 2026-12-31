import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";

import { DashboardWorkspace } from "#/modules/dashboard";

import { DESIGN_SECTIONS, type EditorSection } from "../utils/design-sections";
import { EditorDesignPanel } from "./editor-design-panel";

const routes = {
  display: getRouteApi("/db/page/display-name"),
  about: getRouteApi("/db/page/about-me"),
  background: getRouteApi("/db/page/upload-background"),
  styling: getRouteApi("/db/page/styling-background-color"),
  screen: getRouteApi("/db/page/screen"),
  theme: getRouteApi("/db/page/theme"),
  mallow: getRouteApi("/db/web3/add-mallow"),
  drip: getRouteApi("/db/web3/add-drip"),
  logo: getRouteApi("/db/pro/upload-logo"),
  favicon: getRouteApi("/db/pro/upload-favicon"),
  meta: getRouteApi("/db/pro/meta-tags"),
  fontName: getRouteApi("/db/pro/fonts-username"),
  fontAbout: getRouteApi("/db/pro/fonts-bio"),
  fontLink: getRouteApi("/db/pro/fonts-links"),
  analytics: getRouteApi("/db/pro/google-analytics-4"),
};

type EditorDesignScreenProps = { section: EditorSection };

export function EditorDesignScreen({ section }: EditorDesignScreenProps) {
  const { page, design } = routes[section].useLoaderData();
  const [version, setVersion] = useState(0);
  const { nav } = DESIGN_SECTIONS[section];

  return (
    <DashboardWorkspace section={nav} version={version}>
      {page && design ? (
        <EditorDesignPanel
          key={`${page.id}-${section}`}
          section={section}
          page={page}
          design={design}
          onChanged={() => setVersion((current) => current + 1)}
        />
      ) : null}
    </DashboardWorkspace>
  );
}
