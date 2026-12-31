import { z } from "zod";

import type { PageImportReport } from "./report.ts";

const RoleSchema = z
  .object({ uid: z.string().catch(""), access: z.string().array().catch([]) })
  .catch({ uid: "", access: [] });

export type Listing = { readonly primary: string; readonly uid: string };

export function readListings(roles: { [primary: string]: z.core.util.JSONType }) {
  const listings = new Map<string, Listing>();
  for (const [primary, record] of Object.entries(roles)) {
    const { uid, access } = RoleSchema.parse(record);
    for (const username of access) {
      if (username !== primary) listings.set(username, { primary, uid });
    }
  }
  return listings;
}

// -----
// A Page's own record names its owner. Roles is used only when that record
// names no moved Account, and a disagreement is left for the owner to check.
// -----
export function ownerOf(profileUid: string, listing: Listing | undefined, accounts: Map<string, string>) {
  if (accounts.has(profileUid)) return profileUid;
  return listing && accounts.has(listing.uid) ? listing.uid : undefined;
}

export function noteDisputedListing(
  username: string,
  owner: string,
  listing: Listing | undefined,
  report: PageImportReport,
) {
  if (!listing || listing.uid === owner) return;
  const reason = `lists ${username}, which belongs to another Account`;
  report.notices.push({ collection: "Roles", id: listing.primary, reason });
}
