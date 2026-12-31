import type { LinkProps } from "@tanstack/react-router";

export type DashboardSectionName = "web3" | "pro" | "page" | "admin";

type DashboardNavGroup = {
  title: string;
  help: string;
  options: [label: string, to: LinkProps["to"]][];
};

export const DASHBOARD_NAVS = {
  web3: [
    {
      title: "Web 3",
      help: "Platforms",
      options: [
        ["Mallow", "/db/web3/add-mallow"],
        ["Drip", "/db/web3/add-drip"],
      ],
    },
  ],
  pro: [
    {
      title: "Branding",
      help: "Page logo and favicon",
      options: [
        ["Logo", "/db/pro/upload-logo"],
        ["Favicon", "/db/pro/upload-favicon"],
      ],
    },
    { title: "Meta Tags", help: "Page title and description", options: [["Page details", "/db/pro/meta-tags"]] },
    {
      title: "Fonts",
      help: "Customize fonts",
      options: [
        ["Username", "/db/pro/fonts-username"],
        ["Bio", "/db/pro/fonts-bio"],
        ["Links", "/db/pro/fonts-links"],
      ],
    },
    { title: "Analytics", help: "Page analytics", options: [["Google Analytics 4", "/db/pro/google-analytics-4"]] },
    { title: "Profile", help: "Multi Profile", options: [["Add Profile", "/db/pro/add-profile"]] },
  ],
  page: [
    {
      title: "Profile",
      help: "All about you",
      options: [
        ["Avatar", "/db/page/upload-avatar-multi"],
        ["Cover", "/db/page/upload-cover-multi"],
        ["About Me", "/db/page/about-me"],
        ["Display Name", "/db/page/display-name"],
      ],
    },
    {
      title: "Page",
      help: "Background and styling",
      options: [
        ["Background", "/db/page/upload-background"],
        ["Styling", "/db/page/styling-background-color"],
        ["Screens", "/db/page/screen"],
      ],
    },
    { title: "Theme", help: "Theme modes", options: [["Themes", "/db/page/theme"]] },
  ],
  admin: [{ title: "Admin", help: "Access", options: [["Search", "/db/admin/admin-search"]] }],
} satisfies Record<DashboardSectionName, DashboardNavGroup[]>;
