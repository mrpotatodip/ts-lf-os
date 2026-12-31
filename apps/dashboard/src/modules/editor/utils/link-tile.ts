import type { EditorLink } from "@repo/contracts";

export const linkName = (link: EditorLink) => link.label || link.description || "(no label)";

export const linkTileBackground = (link: EditorLink, site: string) => {
  const image = link.images[0] ?? link.image;
  if (!image) return undefined;
  return `linear-gradient(rgba(233,233,239,0.3), rgba(233,233,239,0.4)), url("${new URL(image, site).href}")`;
};
