import { AccountListItemSchema, AccountSchema, InviteCodeSchema, type UpdateAccountBody } from "@repo/contracts";
import { z } from "zod";

const FoundSchema = z.object({ data: AccountListItemSchema.array() });
const ChangedSchema = z.object({ data: AccountSchema });
const IssuedSchema = z.object({ data: InviteCodeSchema });

const send = (method: string, path: string, body: string) =>
  fetch(path, { method, headers: { "content-type": "application/json" }, body });

async function answered(response: Response) {
  if (!response.ok) throw new Error(`The admin call failed with status ${response.status}`);
  return response.json();
}

export async function readAdminAccess(): Promise<boolean> {
  const response = await fetch("/api/admin");
  if (response.status === 401 || response.status === 403) return false;
  await answered(response);
  return true;
}

export async function searchAccounts(username: string) {
  const response = await fetch(`/api/admin/accounts?${new URLSearchParams({ username })}`);
  return FoundSchema.parse(await answered(response)).data;
}

export async function updateAccount(id: string, change: UpdateAccountBody) {
  const response = await send("PATCH", `/api/admin/accounts/${encodeURIComponent(id)}`, JSON.stringify(change));
  return ChangedSchema.parse(await answered(response)).data;
}

export async function createInviteCode(accountId: string) {
  const response = await send("POST", "/api/admin/invite-codes", JSON.stringify({ accountId }));
  return IssuedSchema.parse(await answered(response)).data.code;
}
