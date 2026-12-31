import type { AccountListItem, UpdateAccountBody } from "@repo/contracts";
import { type FormEvent, useState } from "react";

import { createInviteCode, searchAccounts, updateAccount } from "../api";

export function useAccountSearch() {
  const [account, setAccount] = useState<AccountListItem | null>(null);
  const [codes, setCodes] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setNotice(null);
    await work().catch(() => setNotice("Sorry, something went wrong."));
    setBusy(false);
  };

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = String(new FormData(event.currentTarget).get("username")).trim();
    return run(async () => {
      setAccount(null);
      setCodes([]);
      const [found] = await searchAccounts(username);
      if (!found) return setNotice("Account cannot be found.");
      setAccount(found);
    });
  };

  const change = (current: AccountListItem, update: UpdateAccountBody) =>
    run(async () => {
      const changed = await updateAccount(current.id, update);
      setAccount({ ...current, ...changed });
    });

  const issueCode = (current: AccountListItem) =>
    run(async () => {
      const code = await createInviteCode(current.id);
      setCodes((earlier) => [code, ...earlier]);
    });

  return { account, codes, notice, isBusy, search, change, issueCode };
}
