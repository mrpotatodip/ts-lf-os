import { createCipheriv, scrypt, timingSafeEqual } from "node:crypto";

import type { ImportedPasswordHash } from "@repo/db";

export type FirebaseScrypt = {
  readonly signerKey: string;
  readonly saltSeparator: string;
  readonly rounds: number;
  readonly memCost: number;
};

const KEY_BYTES = 32;

const deriveKey = (password: string, salt: Buffer, params: FirebaseScrypt) =>
  new Promise<Buffer>((resolve, reject) => {
    const options = { N: 2 ** params.memCost, r: params.rounds, p: 1 };
    scrypt(password, salt, KEY_BYTES, options, (error, key) => (error ? reject(error) : resolve(key)));
  });

// -----
// Firebase's variant of scrypt: the derived key encrypts the project's signer
// key with AES-256-CTR, and the result is the stored hash.
// -----
export async function verifyFirebasePassword(
  password: string,
  stored: ImportedPasswordHash,
  params: FirebaseScrypt,
): Promise<boolean> {
  const salt = Buffer.concat([Buffer.from(stored.salt, "base64"), Buffer.from(params.saltSeparator, "base64")]);
  const cipher = createCipheriv("aes-256-ctr", await deriveKey(password, salt, params), Buffer.alloc(16));
  const actual = Buffer.concat([cipher.update(Buffer.from(params.signerKey, "base64")), cipher.final()]);
  const expected = Buffer.from(stored.hash, "base64");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
