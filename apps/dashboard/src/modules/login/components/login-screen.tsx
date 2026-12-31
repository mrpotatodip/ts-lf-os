import { useSignIn } from "../hooks";

const MESSAGES = new Map([
  ["EMAIL_NOT_VERIFIED", "Please verify your email before you sign in."],
  ["TOO_MANY_TRIES", "Too many tries. Try again soon."],
  ["INVALID_EMAIL_OR_PASSWORD", "Account cannot be found."],
]);

const SOCIALS = [
  ["Twitter", "https://twitter.com/lynkfire"],
  ["Instagram", "https://www.instagram.com/lynk.fire"],
  ["Patreon", "https://www.patreon.com/lynkfire"],
  ["Discord", "https://discord.com/invite/QFHe6PPrfk"],
] as const;

export function LoginScreen() {
  const { failure, isSigningIn, signIn } = useSignIn();

  return (
    <main className="auth">
      <img className="auth-symbol" src="/lynkfire-symbol-black.svg" alt="Lynkfire" />
      {failure ? (
        <div className="auth-error" role="alert">
          <strong>Sorry, something went wrong.</strong>
          <p>{MESSAGES.get(failure) ?? "Please try again."}</p>
        </div>
      ) : null}
      <form method="post" onSubmit={signIn}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button type="submit" disabled={isSigningIn}>
          {isSigningIn ? "Signing In ..." : "Sign In"}
        </button>
      </form>
      <a href="/forgot-password">Forgot password?</a>
      <a href="/register">Create an account</a>
      <nav className="auth-socials">
        {SOCIALS.map(([name, address]) => (
          <a key={name} href={address} target="_blank" rel="noreferrer">
            {name}
          </a>
        ))}
      </nav>
    </main>
  );
}
