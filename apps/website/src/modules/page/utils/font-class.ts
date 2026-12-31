import type { PageFont } from "@repo/contracts";

export const fontClass = (font: PageFont, defaultWeight = "") =>
  [font.family, font.weight || defaultWeight, font.style].filter(Boolean).join(" ");
