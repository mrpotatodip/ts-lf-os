import { SharedAuthScreen } from "#/modules/shared";

import { useSignIn } from "../hooks";

const MESSAGES = new Map([
  ["EMAIL_NOT_VERIFIED", "Please verify your email before you sign in. Check your inbox for a new link."],
  ["TOO_MANY_TRIES", "Too many tries. Try again soon."],
  ["INVALID_EMAIL_OR_PASSWORD", "Account cannot be found."],
]);

export function LoginScreen() {
  const { failure, isSigningIn, signIn } = useSignIn();

  return (
    <SharedAuthScreen>
      {failure ? (
        <div className="error mb-4" role="alert">
          <strong className="tracking-wider">Sorry, something went wrong.</strong>
          <p>{MESSAGES.get(failure) ?? "Please try again."}</p>
        </div>
      ) : null}
      <form className="form" method="post" onSubmit={signIn}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button type="submit" className="button" disabled={isSigningIn}>
          {isSigningIn ? "Signing In ..." : "Sign In"}
        </button>
      </form>
      <div className="auth-links">
        <a href="/forgot-password">Forgot password?</a>
        <a href="/register">
          Don&apos;t have an account? <span>Create an account</span>
        </a>
      </div>
    </SharedAuthScreen>
  );
}
