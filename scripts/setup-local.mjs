#!/usr/bin/env node
// Writes apps/lf-core-api/.dev.vars for local development with made-up values.
// An existing file is left as it is.
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const target = fileURLToPath(new URL("../apps/lf-core-api/.dev.vars", import.meta.url));

// The Firebase values only check passwords moved from the old app, which a
// local database does not hold.
const values = {
  AUTH_SECRET: randomBytes(32).toString("base64url"),
  FIREBASE_SCRYPT_SIGNER_KEY: "local-unused",
  FIREBASE_SCRYPT_SALT_SEPARATOR: "local-unused",
  FIREBASE_SCRYPT_ROUNDS: "8",
  FIREBASE_SCRYPT_MEM_COST: "14",
};

if (fs.existsSync(target)) {
  console.log("apps/lf-core-api/.dev.vars exists: left as it is");
} else {
  const text = Object.entries(values)
    .map(([key, value]) => `${key}=${value}\n`)
    .join("");
  fs.writeFileSync(target, text, { mode: 0o600 });
  console.log("wrote apps/lf-core-api/.dev.vars with made-up local values");
}
