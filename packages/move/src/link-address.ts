import { LinkUrlSchema } from "@repo/contracts";

export type Address = { readonly url: string; readonly note: "kept" | "changed" | "refused" };

const BLANK = new Set(["", "http://", "https://"]);
const EMAIL = /^[^\s/:@]+@[^\s/:@]+\.[a-z]{2,}$/i;
const HOST_FIRST = /^(?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]\S*)?$/i;

// -----
// Only an address that can mean one thing is completed. The rest is left off
// the Link and reported, for the creator to type again.
// -----
function completed(address: string): string | undefined {
  if (LinkUrlSchema.safeParse(address).success) return address;
  if (EMAIL.test(address)) return `mailto:${address}`;
  if (HOST_FIRST.test(address)) return `https://${address.replace(/^\/\//, "")}`;
  return undefined;
}

export function readAddress(stored: string): Address {
  const trimmed = stored.trim();
  if (BLANK.has(trimmed)) return { url: "", note: "kept" };
  const url = completed(trimmed);
  if (url === undefined) return { url: "", note: "refused" };
  return { url, note: url === stored ? "kept" : "changed" };
}
