# Effect

**Covers:** any file that builds or runs an `Effect`, and `apps/elise-pos-api/src/lib/effect-runner.ts`, which holds the shared error tags and the runner.

**Doesn't cover:** code that doesn't import `effect`, such as `@repo/db`, the core and the modules. It follows its own scope.

Ported from ts-elise-lab (ADR 0004). elise-os runs Effect 4 everywhere. Check the v4 docs (`/docs/v4/`) before copying an example.

| # | Section |
|---|---|
| 1 | [Effect: Writing effects](#1-effect-writing-effects) |
| 2 | [Effect: Errors](#2-effect-errors) |
| 3 | [Effect: Running effects](#3-effect-running-effects) |
| 4 | [Effect: Layers in the API](#4-effect-layers-in-the-api) |

---

## 1. Effect: Writing effects

**1.1 `[House]` Write sequential logic with `Effect.gen` and `yield*`.** Use `pipe` for short transforms on one effect.

**1.2 `[Lint]` Wrap a promise with `Effect.tryPromise` and always pass `catch`** (`anti-slop-effect/require-try-promise-catch`). `dbQuery()` does it for a database call. Use `Effect.promise` only for a promise that can't reject.

**1.3 `[Lint]` Never `throw` inside an effect** (`anti-slop-effect/no-throw-in-effect-gen`). Fail with a tag.

**1.4 `[House]` Who owns the data decides what a parse failure is.** Data from outside the program is an expected failure. A row of your own database that does not fit its type is a bug: don't model it as an error a caller handles.

---

## 2. Effect: Errors

**2.1 `[Lint]` Every expected error is a tagged class** made with `Data.TaggedError`, and the class name is the tag (`anti-slop-effect/require-tagged-error-name`). Fail with `return yield* new Tag()` (`anti-slop-effect/require-return-yield-error`).

**2.2 `[House]` The runner file holds a small, shared set of tags:** `NotFound`, `Refused` (a 4xx with its code and message) and `DbError` (keeps its `cause`). A new tag joins only when the boundary must handle it differently, and it breaks the `switch` in `toAppError` until mapped.

**2.3 `[Lint]` Handle errors by tag** with `Effect.catchTag`, never catch them all (`anti-slop-effect/no-effect-catch-all`).

**2.4 `[House]` Let a database constraint do the check** and map its error code to a tag, not a read followed by a write.

**2.5 `[House]` Keep the cause.** Never replace it with `String(error)` or a new message alone.

---

## 3. Effect: Running effects

**3.1 `[Lint]` Only the runner calls `Effect.run*`** (`anti-slop-effect/no-effect-run-outside-runner`). Route handlers and middleware call `runEffect()` once per unit of work.

**3.2 `[House]` `runEffect()` accepts only `AppFailure` errors,** maps each to an `AppError` in one `switch` with no `default`, and turns a defect into a 500 that says nothing about its cause.

---

## 4. Effect: Layers in the API

**4.1 `[Lint]` A module's `handlers/` and `queries/` return effects:** no `async` outside an `Effect.tryPromise` callback, a transaction callback or a helper whose first parameter is `tx` (`anti-slop-effect/no-async-in-effect-layers`).

**4.2 `[Lint]` An exported service declares its type,** `Effect.Effect<A, E>` with each error listed (`anti-slop-effect/require-effect-return-type`). A service is named `{verb}{Thing}Svc`.

**4.3 `[Lint]` A service never runs an effect** (`anti-slop-effect/no-run-effect-in-effect-layers`).

**4.4 `[House]` Pass dependencies as arguments** (`AppDeps`, `tx`, the staff context). No `Layer` or `Context.Service` until many effects need one, so a test passes a stub with no module mocking.
