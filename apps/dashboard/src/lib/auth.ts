import { type Db, readImportedPasswordHash, schema } from "@repo/db";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { hashPassword, verifyPassword } from "better-auth/crypto";

import type { SendEmail } from "#/lib/email";
import { type FirebaseScrypt, verifyFirebasePassword } from "#/lib/password";
import { isWithinLimit } from "#/lib/rate-limit";
import { sendResetLink } from "#/lib/reset-email";
import { sendVerificationLink } from "#/lib/verification-email";

export type AuthSettings = {
  readonly url: string;
  readonly secret: string;
  readonly firebaseScrypt: FirebaseScrypt;
  readonly sendEmail: SendEmail;
};

export type Later = NonNullable<NonNullable<BetterAuthOptions["advanced"]>["backgroundTasks"]>["handler"];

// -----
// better-auth skips the origin check under a test runner unless it is set.
// -----
const ADVANCED = { disableOriginCheck: false, ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } };

export function authOn(db: Db, settings: AuthSettings, later?: Later) {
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
    // -----
    // A link that expired or never arrived is sent again when the right
    // password is used, a few times an hour.
    // -----
    emailVerification: {
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, token }) => {
        if (await isWithinLimit(db, "verification-email", user.email)) {
          await sendVerificationLink(settings.sendEmail, settings.url, user.email, token);
        }
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: ({ user, token }) => sendResetLink(settings.sendEmail, settings.url, user.email, token),
      password: {
        hash: hashPassword,
        verify: async ({ hash, password }) => {
          const imported = readImportedPasswordHash(hash);
          if (imported) return verifyFirebasePassword(password, imported, settings.firebaseScrypt);
          return verifyPassword({ hash, password });
        },
      },
    },
    advanced: later ? { ...ADVANCED, backgroundTasks: { handler: later } } : ADVANCED,
  });
}
