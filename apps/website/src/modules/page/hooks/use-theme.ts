import type { Page } from "@repo/contracts";
import { useState } from "react";

export const useTheme = (creatorTheme: Page["theme"]) => {
  const [chosen, setChosen] = useState<Page["theme"] | null>(null);
  const theme = chosen ?? creatorTheme;
  return { theme, toggle: () => setChosen(theme === "dark" ? "light" : "dark") };
};
