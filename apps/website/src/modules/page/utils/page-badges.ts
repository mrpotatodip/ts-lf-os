import type { PageBadge } from "@repo/contracts";
import type { ProVia } from "@repo/db";

type Creator = readonly [wallet: string, username: string];

const REASONS = new Map<string, PageBadge["kind"]>([
  ["patreon", "patreon"],
  ["sponsor", "sponsor"],
  ["invited", "invited"],
]);

const creatorBadge = (kind: PageBadge["kind"], [wallet, username]: Creator): PageBadge[] =>
  wallet || username ? [{ kind, username }] : [];

export const pageBadges = (proVia: ProVia | null, mallow: Creator, drip: Creator): PageBadge[] => {
  if (proVia === null) return [];
  const reason = REASONS.get(proVia);
  return [
    { kind: "pro", username: "" },
    ...(reason ? [{ kind: reason, username: "" }] : []),
    ...creatorBadge("mallow", mallow),
    ...creatorBadge("drip", drip),
  ];
};
