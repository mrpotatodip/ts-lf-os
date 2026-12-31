import { Effect } from "effect";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";

import type { AppDeps } from "#/app";
import { authOn } from "#/lib/auth";
import { DbError, dbQuery, Refused } from "#/lib/effect-runner";

const FailureSchema = z.object({ code: z.string(), message: z.string() });

export type AuthCall = {
  readonly path: "sign-in/email" | "sign-out" | "get-session";
  readonly request: Request;
  readonly body?: string;
};

export type AuthAnswer = { readonly payload: z.core.util.JSONType; readonly cookies: string[] };

const refusal = (status: number, payload: z.core.util.JSONType) => {
  const failure = FailureSchema.safeParse(payload);
  const fallback =
    status === 429
      ? { code: "TOO_MANY_TRIES", message: "Too many tries. Try again soon." }
      : { code: "AUTH_FAILED", message: "Sign-in failed" };
  // SAFETY: a refusal from better-auth has an error status, which carries a body.
  return new Refused({ status: status as ContentfulStatusCode, ...(failure.success ? failure.data : fallback) });
};

// -----
// better-auth answers, so its own origin check, rate limit and session cookie
// apply. The route puts what it answers in the envelope (Hono JS 3.1).
// -----
export const forwardToAuthSvc = (deps: AppDeps, call: AuthCall): Effect.Effect<AuthAnswer, DbError | Refused> =>
  Effect.gen(function* () {
    const headers = new Headers(call.request.headers);
    headers.delete("content-length");
    headers.set("content-type", "application/json");
    const forwarded = new Request(new URL(`/api/auth/${call.path}`, deps.auth.url), {
      method: call.path === "get-session" ? "GET" : "POST",
      headers,
      body: call.body ?? null,
    });
    const answer = yield* dbQuery(() => deps.db((db) => authOn(db, deps.auth).handler(forwarded)));
    if (answer.status >= 500) {
      return yield* new Refused({ status: 500, code: "INTERNAL_ERROR", message: "Something went wrong" });
    }
    const payload = yield* Effect.tryPromise({
      try: async () => z.json().parse(await answer.json().catch(() => null)),
      catch: (cause) => new DbError({ cause }),
    });
    if (!answer.ok) return yield* refusal(answer.status, payload);
    return { payload, cookies: answer.headers.getSetCookie() };
  });
