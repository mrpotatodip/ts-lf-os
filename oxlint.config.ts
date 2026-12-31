import { defineConfig } from "oxlint";

const FORBID_DEEP_IMPORT = {
  group: ["@repo/*/*", "@repo/*/**"],
  message:
    "Import a package from its name only (`@repo/db`), never a file inside it. What a package does not export, others cannot use.",
};

export default defineConfig({
  ignorePatterns: [
    "packages/oxlint-*/**",
    "**/node_modules/**",
    "**/dist/**",
    "**/*.gen.ts",
    "**/worker-configuration.d.ts",
  ],
  plugins: ["typescript", "unicorn", "oxc", "vitest", "promise", "node"],
  categories: {
    correctness: "error",
    suspicious: "error",
  },
  jsPlugins: [
    { name: "anti-slop", specifier: "./packages/oxlint-anti-slop/index.ts" },
    { name: "anti-slop-effect", specifier: "./packages/oxlint-effect/index.ts" },
  ],
  rules: {
    "anti-slop/no-chained-type-assertions": "error",
    "anti-slop/no-conditional-empty-object-spread": "error",
    "anti-slop/no-known-value-widening": "error",
    "anti-slop/no-module-mocking": "error",
    "anti-slop/no-object-parameters": "error",
    "anti-slop/no-reflect-apply": "error",
    "anti-slop/no-reflect-get": "error",
    "anti-slop/no-runtime-typeof": "error",
    "anti-slop/no-shape-in-symbol-names": "error",
    "anti-slop/no-unknown-parameters": "error",
    "anti-slop/no-unknown-returns": "error",
    "anti-slop/no-unknown-type-aliases": "error",
    "anti-slop/no-unlisted-comments": "error",
    "anti-slop/no-unsafe-dictionary-type": "error",
    "anti-slop/no-widen-then-assert": "error",
    "anti-slop/require-safety-comment-for-type-assertion": "error",
    "anti-slop-effect/no-effect-catch-all": "error",
    "anti-slop-effect/no-effect-run-outside-runner": "error",
    "anti-slop-effect/no-throw-in-effect-gen": "error",
    "anti-slop-effect/require-try-promise-catch": "error",
    "anti-slop-effect/require-return-yield-error": "error",
    "anti-slop-effect/require-tagged-error-name": "error",
    "typescript/consistent-type-definitions": ["error", "type"],
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    eqeqeq: "error",
    "no-console": "error",
    "no-var": "error",
    "prefer-const": "error",
    "node/no-process-env": "error",
    "no-restricted-imports": ["error", { patterns: [FORBID_DEEP_IMPORT] }],
    "no-underscore-dangle": ["error", { allow: ["_tag"] }],
  },
  overrides: [
    // -----
    // TanStack Router and Start type the app by augmenting their `Register`
    // interface, which a `type` cannot do.
    // -----
    {
      files: ["apps/*/src/router.tsx", "apps/website/src/lib/render-page.ts"],
      rules: { "typescript/consistent-type-definitions": "off" },
    },
    // -----
    // A module's handlers and queries return effects and never run one
    // (Effect 4).
    // -----
    {
      files: ["apps/*/src/modules/**/handlers/**", "apps/*/src/modules/**/queries/**"],
      rules: {
        "anti-slop-effect/no-async-in-effect-layers": "error",
        "anti-slop-effect/no-run-effect-in-effect-layers": "error",
        "anti-slop-effect/require-effect-return-type": "error",
      },
    },
    // -----
    // The shared runner is the one file that runs an effect (Effect 3.1).
    // -----
    {
      files: ["apps/lf-core-api/src/lib/effect-runner.ts"],
      rules: { "anti-slop-effect/no-effect-run-outside-runner": "off" },
    },
    // -----
    // Every app (React 8.1). A Worker's entry and a route of the Hono API
    // are read by their default export.
    // -----
    {
      files: ["apps/*/src/**"],
      plugins: ["typescript", "unicorn", "oxc", "promise", "node", "react", "jsx-a11y", "import"],
      rules: {
        "react/react-in-jsx-scope": "off",
        "import/no-default-export": "error",
        "no-restricted-imports": [
          "error",
          {
            patterns: [FORBID_DEEP_IMPORT],
            paths: [
              {
                name: "react",
                importNames: ["useEffect", "useLayoutEffect", "useInsertionEffect"],
                message: "Derive during render or act in the event handler (React 5.1).",
              },
              { name: "hono/client", message: "Parse answers with a contract, not the RPC client (Hono JS 2.3)." },
            ],
          },
        ],
      },
    },
    {
      files: [
        "apps/*/src/server.ts",
        "apps/lf-core-api/src/modules/*/index.ts",
        "apps/lf-core-api/src/modules/*/api/*.ts",
      ],
      plugins: ["import"],
      rules: { "import/no-default-export": "off" },
    },
    {
      files: ["**/__tests__/**"],
      rules: {
        "anti-slop-effect/no-effect-catch-all": "off",
        "anti-slop-effect/no-effect-run-outside-runner": "off",
        "anti-slop-effect/no-throw-in-effect-gen": "off",
        "anti-slop-effect/require-try-promise-catch": "off",
        "vitest/expect-expect": "error",
        "vitest/no-conditional-expect": "error",
        "vitest/no-disabled-tests": "error",
        "vitest/no-focused-tests": "error",
        "vitest/no-identical-title": "error",
        "vitest/no-restricted-matchers": [
          "error",
          {
            toMatchSnapshot: "No snapshot tests (General 3.1).",
            toMatchInlineSnapshot: "No snapshot tests (General 3.1).",
          },
        ],
      },
    },
    // -----
    // The editor's preview frames the public website, which is another origin,
    // so `allow-same-origin` cannot reach the dashboard. Without it the framed
    // Page cannot load its own scripts and would not look as it does to a visitor.
    // -----
    {
      files: ["apps/dashboard/src/modules/dashboard/components/dashboard-preview.tsx"],
      plugins: ["react"],
      rules: { "react/iframe-missing-sandbox": "off" },
    },
  ],
});
