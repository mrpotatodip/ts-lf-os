import { LinkSizeSchema } from "@repo/contracts";
import { type Db, importPage, readAccountNames } from "@repo/db";

import { importAccountPro, readAccountPros } from "./account-pro.ts";
import { parseFirestoreExport, ProfileSchema } from "./firestore-export.ts";
import { inviteCodeImporter } from "./invite-codes.ts";
import { pageFields } from "./page-fields.ts";
import { noteDisputedListing, ownerOf, readListings } from "./page-owners.ts";
import { emptyReport, type PageImportReport } from "./report.ts";
import { planUsernames } from "./usernames.ts";

function reportLinks(report: PageImportReport, username: string, links: ReturnType<typeof pageFields>["links"]) {
  for (const [index, { fields, stored, address, remarks }] of links.entries()) {
    const link = index + 1;
    if (!LinkSizeSchema.safeParse(fields.size).success) {
      report.unofferedSizes.push({ username, link, size: fields.size });
    }
    for (const remark of remarks) {
      report.notices.push({ collection: "Profile", id: username, reason: `Link ${link}: ${remark}` });
    }
    if (address.note === "changed") report.changedAddresses.push({ username, link, from: stored, to: address.url });
    if (address.note === "refused") report.refusedAddresses.push({ username, link, address: stored });
  }
}

function readOwnedPages(
  records: ReturnType<typeof parseFirestoreExport>["Profile"],
  listings: ReturnType<typeof readListings>,
  accounts: Map<string, string>,
  report: PageImportReport,
) {
  return Object.entries(records).flatMap(([username, stored]) => {
    const record = ProfileSchema.safeParse(stored);
    if (!record.success) {
      report.failures.push({ collection: "Profile", id: username, reason: "not a Page record" });
      return [];
    }
    const listing = listings.get(username);
    const accountId = ownerOf(record.data.uid, listing, accounts);
    if (accountId === undefined) {
      report.failures.push({ collection: "Profile", id: username, reason: "no Account" });
      return [];
    }
    noteDisputedListing(username, accountId, listing, report);
    return [{ username, accountId, profile: record.data }];
  });
}

export async function importPages(db: Db, exportText: string, resolutionsText = "{}"): Promise<PageImportReport> {
  const { Profile, Pro, Roles, Codes, Referal } = parseFirestoreExport(exportText);
  const { targets, sharingCapitals, clashes, dropped } = planUsernames(Object.keys(Profile), resolutionsText);
  const report = emptyReport(Object.keys(Profile).length);
  report.clashes = clashes;
  report.dropped = dropped;
  const accounts = await readAccountNames(db);
  const listings = readListings(Roles);
  const owned = readOwnedPages(Profile, listings, accounts, report);
  for (const { username: source, accountId, profile } of owned) {
    const username = targets.get(source);
    if (username === undefined) continue;
    const { page, links } = pageFields(accountId, username, profile);
    const outcome = await importPage(db, {
      ...page,
      isPrimary: source === accounts.get(accountId),
      sharesCapitals: sharingCapitals.has(username),
    });
    if (outcome === "username-taken") {
      report.failures.push({ collection: "Profile", id: source, reason: "Username belongs to another Account" });
      continue;
    }
    report.pages[outcome] += 1;
    reportLinks(report, username, links);
  }
  const own = owned.filter(({ username }) => !listings.has(username));
  await importAccountPro(db, readAccountPros(own, accounts, Pro), report);
  await inviteCodeImporter(db, accounts, report)(Codes, Referal);
  return report;
}
