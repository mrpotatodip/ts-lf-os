import type { DashboardSectionName } from "#/modules/dashboard";

type SectionPanel = { nav: DashboardSectionName; title: string; subtitle: string; isPro: boolean };

const fontPanel = (title: string, what: string) =>
  ({ nav: "pro", title, subtitle: `Customize ${what} fonts and styling`, isPro: true }) as const;

export const DESIGN_SECTIONS = {
  display: { nav: "page", title: "Display Name", subtitle: "Your coolest display name", isPro: false },
  about: { nav: "page", title: "About Me", subtitle: "Stuff about me", isPro: false },
  background: { nav: "page", title: "Upload Background", subtitle: "Upload background photo", isPro: false },
  styling: { nav: "page", title: "Styling", subtitle: "Page styling", isPro: false },
  screen: { nav: "page", title: "Screen", subtitle: "Your page initial screen size", isPro: false },
  theme: { nav: "page", title: "Theme", subtitle: "Theme modes", isPro: false },
  mallow: { nav: "web3", title: "Mallow", subtitle: "Add your Mallow creator account", isPro: true },
  drip: { nav: "web3", title: "Drip", subtitle: "Add your Drip creator account", isPro: true },
  logo: { nav: "pro", title: "Upload Logo", subtitle: "Customize page logo", isPro: true },
  favicon: { nav: "pro", title: "Upload Favicon", subtitle: "Customize page favicon", isPro: true },
  meta: { nav: "pro", title: "Page Details", subtitle: "Page title and description", isPro: true },
  fontName: fontPanel("Username", "username"),
  fontAbout: fontPanel("Bio", "bio"),
  fontLink: fontPanel("Links", "link"),
  analytics: { nav: "pro", title: "Google Analytics 4", subtitle: "Google analytics 4 measurement ID", isPro: true },
} satisfies Record<string, SectionPanel>;

export type EditorSection = keyof typeof DESIGN_SECTIONS;

export type ImageSection = "background" | "logo" | "favicon";

export type DesignSection = Exclude<EditorSection, ImageSection>;

export const isImageSection = (section: EditorSection): section is ImageSection =>
  section === "background" || section === "logo" || section === "favicon";
