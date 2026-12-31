import type { Health } from "@repo/contracts";
import { type OnDb, readHealth } from "@repo/db";
import { Effect } from "effect";

import { dbQuery, Refused } from "#/lib/effect-runner";

const unavailable = () =>
  new Refused({ status: 503, code: "DATABASE_UNAVAILABLE", message: "The database cannot be read" });

export const readHealthSvc = (db: OnDb): Effect.Effect<Health, Refused> =>
  dbQuery(() => db(readHealth)).pipe(
    Effect.catchTag("DbError", () => Effect.fail(unavailable())),
    Effect.flatMap((readable) => (readable ? Effect.succeed<Health>({ database: "ok" }) : Effect.fail(unavailable()))),
  );
