import { Cause, Data, Effect, Exit, Option } from "effect";
import type { ContentfulStatusCode } from "hono/utils/http-status";

import { AppError } from "#/lib/errors";

export class DbError extends Data.TaggedError("DbError")<{ cause: unknown }> {}
export class Refused extends Data.TaggedError("Refused")<{
  status: ContentfulStatusCode;
  code: string;
  message: string;
}> {}
export class StorageError extends Data.TaggedError("StorageError")<{ cause: unknown }> {}

export type AppFailure = DbError | Refused | StorageError;

export const storageCall = <Result>(run: () => Promise<Result>): Effect.Effect<Result, StorageError> =>
  Effect.tryPromise({ try: run, catch: (cause) => new StorageError({ cause }) });

export const dbQuery = <Result>(run: () => Promise<Result>): Effect.Effect<Result, DbError> =>
  Effect.tryPromise({ try: run, catch: (cause) => new DbError({ cause }) });

const internalError = () => new AppError(500, "INTERNAL_ERROR", "Something went wrong");

function toAppError(failure: AppFailure): AppError {
  switch (failure._tag) {
    case "Refused":
      return new AppError(failure.status, failure.code, failure.message);
    case "DbError":
    case "StorageError":
      return internalError();
  }
}

export async function runEffect<Result>(effect: Effect.Effect<Result, AppFailure>): Promise<Result> {
  const exit = await Effect.runPromiseExit(effect);
  if (Exit.isSuccess(exit)) return exit.value;
  const failure = Cause.findErrorOption(exit.cause);
  throw Option.isSome(failure) ? toAppError(failure.value) : internalError();
}
