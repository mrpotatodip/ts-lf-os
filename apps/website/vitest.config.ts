import { resolve } from "node:path";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import type { PluginOption } from "vite";
import { defineConfig } from "vitest/config";

// -----
// TanStack Start's `configureVitest` hook calls an API this vitest does not
// have, and only sets cache keys, so tests run the plugins without it.
// -----
const withoutVitestHook = (option: PluginOption): PluginOption => {
  if (Array.isArray(option)) return option.map(withoutVitestHook);
  if (!option || !("name" in option)) return option;
  if ("configureVitest" in option) delete option.configureVitest;
  return option;
};

export default defineConfig({
  resolve: {
    alias: { "#/": `${resolve(import.meta.dirname, "src")}/` },
  },
  plugins: [withoutVitestHook(tanstackStart()), viteReact()],
  test: {
    css: true,
    hookTimeout: 60_000,
    testTimeout: 30_000,
    server: { deps: { inline: [/@tanstack\/(react-)?(start|router)/] } },
  },
});
