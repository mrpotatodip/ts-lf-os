import { SharedAuthScreen } from "#/modules/shared";

import { createPasswordReset } from "../api";
import { usePasswordReset } from "../hooks";
import { PasswordResetScreenAnswer } from "./password-reset-screen-answer";

export function PasswordResetScreenRequest() {
  const { result, isSending, submit } = usePasswordReset((fields) =>
    createPasswordReset({ email: String(fields.get("email")) }),
  );

  return (
    <SharedAuthScreen>
      <PasswordResetScreenAnswer result={result} success="We have e-mailed your password reset link." />
      <form method="post" onSubmit={submit}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <button type="submit" disabled={isSending}>
          Request a reset link
        </button>
      </form>
      <a href="/login">Back</a>
    </SharedAuthScreen>
  );
}
