import { getRouteApi } from "@tanstack/react-router";

import type { DesignSection } from "./editor-design-fields";
import { EditorDesignPanel } from "./editor-design-panel";
import { EditorPageHeader } from "./editor-page-header";
import type { ImageSection } from "./editor-single-image";

const routes = {
  display: getRouteApi("/db_/page/display-name"),
  about: getRouteApi("/db_/page/about-me"),
  background: getRouteApi("/db_/page/upload-background"),
  styling: getRouteApi("/db_/page/styling-background-color"),
  screen: getRouteApi("/db_/page/screen"),
  theme: getRouteApi("/db_/page/theme"),
  mallow: getRouteApi("/db_/web3/add-mallow"),
  drip: getRouteApi("/db_/web3/add-drip"),
  logo: getRouteApi("/db_/pro/upload-logo"),
  favicon: getRouteApi("/db_/pro/upload-favicon"),
  meta: getRouteApi("/db_/pro/meta-tags"),
  fontName: getRouteApi("/db_/pro/fonts-username"),
  fontAbout: getRouteApi("/db_/pro/fonts-bio"),
  fontLink: getRouteApi("/db_/pro/fonts-links"),
  analytics: getRouteApi("/db_/pro/google-analytics-4"),
};

const TITLES = {
  display: "Display Name",
  about: "About Me",
  background: "Background",
  styling: "Styling",
  screen: "Screens",
  theme: "Themes",
  mallow: "Mallow",
  drip: "Drip",
  logo: "Logo",
  favicon: "Favicon",
  meta: "Page details",
  fontName: "Username Font",
  fontAbout: "Bio Font",
  fontLink: "Links Font",
  analytics: "Google Analytics 4",
};

type EditorDesignScreenProps = { section: DesignSection | ImageSection };

export function EditorDesignScreen({ section }: EditorDesignScreenProps) {
  const { pages, page, design } = routes[section].useLoaderData();
  const navigate = routes[section].useNavigate();

  return (
    <main className="editor">
      <EditorPageHeader
        title={TITLES[section]}
        pages={pages}
        page={page}
        onPick={(pageId) => navigate({ search: { page: pageId } })}
      />
      {page && design ? (
        <EditorDesignPanel key={`${page.id}-${section}`} section={section} page={page} design={design} />
      ) : (
        <p>You have no Page yet.</p>
      )}
    </main>
  );
}
