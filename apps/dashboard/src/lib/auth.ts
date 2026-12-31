import { type Db, readImportedPasswordHash, schema } from "@repo/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { hashPassword, verifyPassword } from "better-auth/crypto";

import { type FirebaseScrypt, verifyFirebasePassword } from "#/lib/password";

export type AuthSettings = {
  readonly url: string;
  readonly secret: string;
  readonly firebaseScrypt: FirebaseScrypt;
};

export function authOn(db: Db, settings: AuthSettings) {
  // -----
  // Without a secret better-auth can fall back to a published default.
  // -----
  if (!settings.secret) throw new Error("AUTH_SECRET is not set");
  return betterAuth({
    baseURL: settings.url,
    basePath: "/api/auth",
    secret: settings.secret,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    // -----
    // Pro is for the server to grant, and Admin is set in the database only:
    // no request may set them.
    // -----
    user: {
      additionalFields: {
        isPro: { type: "boolean", required: false, input: false, returned: false },
        proVia: { type: "string", required: false, input: false, returned: false },
        isAdmin: { type: "boolean", required: false, input: false, returned: false },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      password: {
        hash: hashPassword,
        verify: async ({ hash, password }) => {
          const imported = readImportedPasswordHash(hash);
          if (imported) return verifyFirebasePassword(password, imported, settings.firebaseScrypt);
          return verifyPassword({ hash, password });
        },
      },
    },
    // -----
    // better-auth skips the origin check under a test runner unless it is set.
    // -----
    advanced: { disableOriginCheck: false, ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  });
}
