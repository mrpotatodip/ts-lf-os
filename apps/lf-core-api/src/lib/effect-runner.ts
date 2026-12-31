import { Cause, Data, Effect, Exit, Option } from "effect";
import type { ContentfulStatusCode } from "hono/utils/http-status";

import { AppError } from "#/lib/errors";

export class DbError extends Data.TaggedError("DbError")<{ cause: unknown }> {}
export class Refused extends Data.TaggedError("Refused")<{
  status: ContentfulStatusCode;
  code: string;
  message: string;
}> {}

export type AppFailure = DbError | Refused;

// -----
// A call to storage or a library fails as a query does: the boundary answers
// both the same (Effect 2.2).
// -----
export const storageCall = <Result>(run: () => Promise<Result>): Effect.Effect<Result, DbError> =>
  Effect.tryPromise({ try: run, catch: (cause) => new DbError({ cause }) });

export const dbQuery = <Result>(run: () => Promise<Result>): Effect.Effect<Result, DbError> =>
  Effect.tryPromise({ try: run, catch: (cause) => new DbError({ cause }) });

const internalError = () => new AppError(500, "INTERNAL_ERROR", "Something went wrong");

function toAppError(failure: AppFailure): AppError {
  switch (failure._tag) {
    case "Refused":
      return new AppError(failure.status, failure.code, failure.message);
    case "DbError":
      return internalError();
  }
}

export async function runEffect<Result>(effect: Effect.Effect<Result, AppFailure>): Promise<Result> {
  const exit = await Effect.runPromiseExit(effect);
  if (Exit.isSuccess(exit)) return exit.value;
  const failure = Cause.findErrorOption(exit.cause);
  throw Option.isSome(failure) ? toAppError(failure.value) : internalError();
}
