import { SharedAuthScreen } from "#/modules/shared";

import { useSignUp } from "../hooks";

const FIELDS = [
  ["inviteCode", "Invite Code", "text", "off"],
  ["username", "Username", "text", "username"],
  ["email", "Email", "email", "email"],
  ["password", "Password", "password", "new-password"],
  ["confirmPassword", "Confirm Password", "password", "new-password"],
] as const;

export function SignUpScreenForm() {
  const { result, isSigningUp, signUp } = useSignUp();

  return (
    <SharedAuthScreen>
      {result && "refusal" in result ? (
        <div className="auth-error" role="alert">
          <strong>Sorry, something went wrong.</strong>
          <p>{result.refusal}</p>
        </div>
      ) : null}
      {result && "done" in result ? (
        <output className="auth-success">
          <strong>Awesome!</strong>
          <p>
            {result.done.emailSent
              ? "Please check your email to activate your account."
              : "Your account is ready, but the email could not be sent. Sign in to get a new link."}
          </p>
        </output>
      ) : null}
      <form method="post" onSubmit={signUp}>
        {FIELDS.map(([name, label, type, autoComplete]) => (
          <label key={name}>
            {label}
            <input name={name} type={type} autoComplete={autoComplete} required />
          </label>
        ))}
        <button type="submit" disabled={isSigningUp}>
          {isSigningUp ? "Signing Up ..." : "Sign Up"}
        </button>
      </form>
      <a href="/login">Already have an account? Sign In</a>
    </SharedAuthScreen>
  );
}
