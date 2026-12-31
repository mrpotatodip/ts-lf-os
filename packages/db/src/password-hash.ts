const IMPORTED_PREFIX = "firebase$";

export type ImportedPasswordHash = { readonly salt: string; readonly hash: string };

export const toImportedPasswordHash = (salt: string, hash: string): string => `${IMPORTED_PREFIX}${salt}$${hash}`;

export function readImportedPasswordHash(stored: string): ImportedPasswordHash | undefined {
  if (!stored.startsWith(IMPORTED_PREFIX)) return undefined;
  const [salt, hash] = stored.slice(IMPORTED_PREFIX.length).split("$");
  return salt && hash ? { salt, hash } : undefined;
}
