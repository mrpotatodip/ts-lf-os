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
        <div className="error mb-4" role="alert">
          <strong className="tracking-wider">Sorry, something went wrong.</strong>
          <p>{result.refusal}</p>
        </div>
      ) : null}
      {result && "done" in result ? (
        <output className="success mb-4">
          <strong className="tracking-wider">Awesome!</strong>
          <p>
            {result.done.emailSent
              ? "Please check your email to activate your account."
              : "Your account is ready, but the email could not be sent. Sign in to get a new link."}
          </p>
        </output>
      ) : null}
      <form className="form" method="post" onSubmit={signUp}>
        {FIELDS.map(([name, label, type, autoComplete]) => (
          <label key={name}>
            {label}
            <input name={name} type={type} autoComplete={autoComplete} required />
          </label>
        ))}
        <button type="submit" className="button" disabled={isSigningUp}>
          {isSigningUp ? "Signing Up ..." : "Sign Up"}
        </button>
      </form>
      <div className="auth-links">
        <a href="/login">
          Already have an account? <span>Sign In</span>
        </a>
      </div>
    </SharedAuthScreen>
  );
}
