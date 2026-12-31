# General

**Covers:** every source file in the repo, in any app or package, written by a person or an agent.

**Doesn't cover:** Markdown docs, and the lint plugins under `packages/oxlint-*`, which are tools, not product code.

| # | Section |
|---|---|
| 1 | [General: Lint and types](#1-general-lint-and-types) |
| 2 | [General: Comments](#2-general-comments) |
| 3 | [General: Tests](#3-general-tests) |
| 4 | [General: Branches and commits](#4-general-branches-and-commits) |
| 5 | [General: Formatting](#5-general-formatting) |

---

## 1. General: Lint and types

**1.1 `[House]` Lint comes first.** A rule a tool can check goes in `oxlint.config.ts`, not in a document. An agent follows a failing lint every time; it follows a sentence in a doc only sometimes. When a review finds a mistake a lint rule could catch, add the rule in the same change.

**1.2 `[House]` Never turn a rule off to get past it.** No `oxlint-disable`, `eslint-disable` or `@ts-ignore`. If a rule is wrong for one file, change `oxlint.config.ts` with an override for that file and a wrapped comment saying why (2.4), so a reviewer sees it.

**1.3 `[Lint]` The type rules.** `tsconfig.base.json` turns on `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Lint forbids `any` (`typescript/no-explicit-any`), the `!` non-null assertion (`typescript/no-non-null-assertion`), `unknown` parameters, returns and type aliases (`anti-slop/no-unknown-*`), chained or widening type assertions, and `interface` (`typescript/consistent-type-definitions`: use `type`).

**1.4 `[Lint]` An `as` assertion needs a reason.** Put a one-line `// SAFETY:` comment right above it (`anti-slop/require-safety-comment-for-type-assertion`). Parse unknown input into a named type instead, wherever you can.

**1.5 `[Lint]` No hidden escape hatches.** No `Reflect.get` or `Reflect.apply`, no module mocking in tests (`anti-slop/no-module-mocking`), no `process.env` outside an app's env module (`node/no-process-env`), no `console` (`no-console`).

**1.6 `[House]` Functions take positional arguments.** Lint forbids a single object parameter (`anti-slop/no-object-parameters`). With more than three arguments, the function is doing too much: split it.

---

## 2. General: Comments

**2.1 `[Lint]` Write no comments** (`anti-slop/no-unlisted-comments`). Names, types and small functions say what the code does. Don't add a comment that repeats the code, narrates a step, labels a block or records a change. Such comments go stale, and an agent adding them only makes a diff look explained.

**2.2 `[Lint]` Only these comments are allowed:**

- **`// SAFETY:`** right above an `as` assertion (1.4).
- **A wrapped block** (2.4) where a rule asks for one: an override in `oxlint.config.ts` (1.2), or a non-obvious business rule a reader would otherwise undo.
- **A directive a tool reads**, where 1.2 does not forbid it.

**2.3 `[House]` Leave other people's comments alone.** Don't delete or reword a comment you didn't write, except in code you are changing anyway.

**2.4 `[House]` An allowed explanatory comment uses the wrapped form:** a `// -----` line, the text in short `//` lines, a closing `// -----`. No `/** */` blocks.

```ts
// -----
// A credit order can never take more
// than what is left on the original line.
// -----
```

---

## 3. General: Tests

**3.1 `[Lint]` These are errors in every `__tests__/` folder:** a test with no assertion (`vitest/expect-expect`), a skipped or focused test, two tests with the same title, an `expect` inside a condition, a snapshot matcher, and a `console` call. Fix the test; never disable the rule.

**3.2 `[House]` Write a test only for these:** a rule of the product (a total, a split, a refund limit, who may do what), a query that reads or writes data, a parser or validator, and a bug that came back. Don't test a type, a constant, a wrapper that passes values through, or a library.

**3.3 `[House]` One test per behavior.** Use `it.each` when one rule runs on many inputs. Check that no existing test already covers the behavior before you add one.

**3.4 `[House]` A new test must fail when the rule breaks.** Break the code once, watch the test fail, then restore it.

**3.5 `[House]` No throwaway test or print scripts.** Run `pnpm check`, or write the one test you will keep.

**3.6 `[House]` Expected values are written out.** Don't compute an expected amount the way the code computes it; write the number (`[333, 333, 334]`).

---

## 4. General: Branches and commits

**4.1 `[Lint]` Branch names are `<project>/<type>/<description>`** (`scripts/lint-branch-name.mjs`, in the pre-commit hook and CI): `pos/feat/split-payment`. The project is a folder under `apps/` or `packages/`, or `root`.

**4.2 `[House]` Branch from `main`; `main` takes squash merges.** Work for a PR goes in a worktree under `.claude/worktrees/`, never in the main checkout.

**4.3 `[House]` Never skip the hook.** No `git commit --no-verify`. If the hook fails, fix the cause.

---

## 5. General: Formatting

**5.1 `[Lint]` oxfmt decides layout.** `pnpm format` rewrites TS, TSX, JS, MJS and CSS with the root `.oxfmtrc.json` (line width 120). Don't tune layout by hand or add another formatter config. The edit hook formats each file an agent writes; `pnpm check` and CI fail on a file oxfmt would change.

**5.2 `[House]` A formatting-only change is its own commit.**
