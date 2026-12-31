# React

**Covers:** the `src/` of `apps/website` and `apps/dashboard`: feature modules (`src/modules/`), routes (`src/routes/`), and the app-wide folders. 6.2 and 6.3 also cover `apps/lf-core-api`.

**Doesn't cover:** the Worker side (Worker frontend) and the API (Hono JS).

**Packages:** `react`, `react-dom`, `@tanstack/react-start` and `@tanstack/react-router`. Rules for data fetching, forms and styling join this file with the package that brings them.

| # | Section |
|---|---|
| 1 | [React: Module layout](#1-react-module-layout) |
| 2 | [React: Routes](#2-react-routes) |
| 3 | [React: Calling the API](#3-react-calling-the-api) |
| 4 | [React: Components](#4-react-components) |
| 5 | [React: Effects, state and the browser](#5-react-effects-state-and-the-browser) |
| 6 | [React: TypeScript, lint and tests](#6-react-typescript-lint-and-tests) |

---

## 1. React: Module layout

**1.1 `[House]` One feature, one module.** Each feature lives in `src/modules/{module}/` (kebab-case) and has only the folders it needs:

```
{module}/
├── index.ts        # what routes and other modules use
├── api/            # calls to the API (§3); the API's routes are in apps/lf-core-api (Hono JS 1.1)
├── hooks/          # logic the components share
├── components/     # React components
├── utils/          # pure functions
└── __tests__/
```

**1.2 `[House]` File and symbol names carry the module name.** Components are `{module}-{thing}.tsx` and export `{Module}{Thing}`. Hooks are `use-{thing}.ts`.

**1.3 `[House]` Import another module through its root barrel only,** `#/modules/{module}`.

**1.4 `[House]` Code used by two or more modules goes in `modules/shared`.** App-wide infrastructure goes in `src/lib`.

---

## 2. React: Routes

**2.1 `[House]` Keep route files thin.** A route declares itself and renders one module component. No layout, hooks or data shaping.

**2.2 `[House]` Redirects go in `beforeLoad`,** never in a component or an effect.

**2.3 `[TanStack docs]` Name the route in `useParams`** (`useParams({ from })`), which gives typed params ([docs](https://tanstack.com/router/latest/docs/framework/react/api/router/useParamsHook)).

**2.4 `[House]` Never edit `src/routeTree.gen.ts`.** `vite dev` and `vite build` write it. Commit it, so typecheck runs without a build.

**2.5 `[House]` URLs match the current app.** A route keeps the address creators and visitors use today.

---

## 3. React: Calling the API

**3.1 `[House]` The dashboard's browser code calls its own origin under `/api`.** The calls live in the module's `api/` folder. Components and hooks never call `fetch`.

**3.2 `[House]` Every request body and answer is a schema of `@repo/contracts`.** An answer outside the contract is a failure.

---

## 4. React: Components

**4.1 `[Lint]` Named exports only** (`import/no-default-export`), with named function components and no `React.FC`. Props are a `type {Component}Props` declared above the component.

**4.2 `[House]` One exported component per file.** Small private pieces in the same file are fine.

**4.3 `[House]` Components render; hooks hold logic** and return data or callbacks, never JSX. Put rules in `utils/` so they can be tested without rendering.

---

## 5. React: Effects, state and the browser

**5.1 `[Lint]` No `useEffect`, `useLayoutEffect` or `useInsertionEffect`** (`no-restricted-imports`), after [You might not need an effect](https://react.dev/learn/you-might-not-need-an-effect). Derive data during render, act in the event handler, reset state with a `key`, and read a value that changes outside React with `useSyncExternalStore`.

**5.2 `[House]` When an effect is the right tool,** put it in its own hook file, give that file an override in `oxlint.config.ts` saying what it syncs with, and clean up after it.

**5.3 `[House]` Browser APIs stay where only the browser runs:** a `ssr: false` route, an event handler, or behind `import.meta.env.SSR`.

---

## 6. React: TypeScript, lint and tests

**6.1 `[Lint]` The web apps' lint rules,** on top of General 1: the `react` and `jsx-a11y` plugins.

**6.2 `[House]` Types come from schemas where one exists:** `export type X = z.infer<typeof XSchema>`.

**6.3 `[House]` Tests live in `__tests__/`.** Pass dependencies in; never mock a module.
