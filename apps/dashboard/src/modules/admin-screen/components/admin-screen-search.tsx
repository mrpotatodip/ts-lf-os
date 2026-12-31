import { DashboardWorkspace } from "#/modules/dashboard";

import { useAccountSearch } from "../hooks";

const REASONS = [
  ["invited", "Invited"],
  ["patreon", "Patreon"],
  ["sponsor", "Sponsor"],
] as const;

export function AdminScreenSearch() {
  const { account, codes, notice, isBusy, search, change, issueCode } = useAccountSearch();

  return (
    <DashboardWorkspace section="admin">
      <header className="flex flex-col">
        <span className="text-xl font-bold tracking-wide text-gray-600">Search Profile</span>
        <span className="text-sm tracking-wider text-gray-500">Profile and Pro details</span>
      </header>
      <form className="form" onSubmit={search}>
        <label>
          Search Username
          <input name="username" autoComplete="off" required />
        </label>
        <button type="submit" className="button" disabled={isBusy}>
          Search
        </button>
      </form>
      {notice ? <p role="alert">{notice}</p> : null}
      {account ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-bold">{account.username}</h2>
          <p>{account.isPro ? "Active" : "Not Active"}</p>
          <p>{account.proVia}</p>
          <button
            type="button"
            className="button"
            disabled={isBusy}
            onClick={() => change(account, { isPro: !account.isPro })}
          >
            {account.isPro ? "Disable" : "Enable"}
          </button>
          {REASONS.map(([proVia, label]) => (
            <button
              key={proVia}
              type="button"
              className="button"
              disabled={isBusy}
              onClick={() => change(account, { proVia })}
            >
              {label}
            </button>
          ))}
          <button type="button" className="button" disabled={isBusy} onClick={() => issueCode(account)}>
            Generate Invite Code
          </button>
          <ul>
            {codes.map((code) => (
              <li key={code} className="font-mono">
                {code}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </DashboardWorkspace>
  );
}
