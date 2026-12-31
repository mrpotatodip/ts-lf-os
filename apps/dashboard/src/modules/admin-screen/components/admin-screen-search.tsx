import { useAccountSearch } from "../hooks";

const REASONS = [
  ["invited", "Invited"],
  ["patreon", "Patreon"],
  ["sponsor", "Sponsor"],
] as const;

export function AdminScreenSearch() {
  const { account, codes, notice, isBusy, search, change, issueCode } = useAccountSearch();

  return (
    <main className="admin">
      <h1>Search Profile</h1>
      <p>Profile and Pro details</p>
      <form onSubmit={search}>
        <label>
          Search Username
          <input name="username" autoComplete="off" required />
        </label>
        <button type="submit" disabled={isBusy}>
          Search
        </button>
      </form>
      {notice ? <p role="alert">{notice}</p> : null}
      {account ? (
        <section>
          <h2>{account.username}</h2>
          <p>{account.isPro ? "Active" : "Not Active"}</p>
          <p>{account.proVia}</p>
          <button type="button" disabled={isBusy} onClick={() => change(account, { isPro: !account.isPro })}>
            {account.isPro ? "Disable" : "Enable"}
          </button>
          {REASONS.map(([proVia, label]) => (
            <button key={proVia} type="button" disabled={isBusy} onClick={() => change(account, { proVia })}>
              {label}
            </button>
          ))}
          <button type="button" disabled={isBusy} onClick={() => issueCode(account)}>
            Generate Invite Code
          </button>
          <ul>
            {codes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
