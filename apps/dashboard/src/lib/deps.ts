import { onConnection } from "@repo/db";

import type { AppDeps, Bindings } from "#/app";
import { sendEmailOn } from "#/lib/email";

export const depsFromEnv = (env: Bindings): AppDeps => ({
  db: (run) => onConnection(env.HYPERDRIVE.connectionString, run),
  websiteUrl: env.WEBSITE_URL,
  images: env.IMAGES,
  auth: {
    url: env.DASHBOARD_URL,
    secret: env.AUTH_SECRET,
    firebaseScrypt: {
      signerKey: env.FIREBASE_SCRYPT_SIGNER_KEY,
      saltSeparator: env.FIREBASE_SCRYPT_SALT_SEPARATOR,
      rounds: Number(env.FIREBASE_SCRYPT_ROUNDS),
      memCost: Number(env.FIREBASE_SCRYPT_MEM_COST),
    },
    sendEmail: sendEmailOn(env.EMAIL),
  },
});
