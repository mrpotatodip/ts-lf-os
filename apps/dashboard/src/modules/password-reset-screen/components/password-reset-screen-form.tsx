import { SharedAuthScreen } from "#/modules/shared";

import { updatePasswordReset } from "../api";
import { usePasswordReset } from "../hooks";
import { PasswordResetScreenAnswer } from "./password-reset-screen-answer";

type PasswordResetScreenFormProps = { token: string };

export function PasswordResetScreenForm({ token }: PasswordResetScreenFormProps) {
  const { result, isSending, submit } = usePasswordReset((fields) =>
    updatePasswordReset({ token, password: String(fields.get("password")) }),
  );

  return (
    <SharedAuthScreen>
      <PasswordResetScreenAnswer result={result} success="Password reset successful." />
      <form className="form" method="post" onSubmit={submit}>
        <label>
          New Password
          <input name="password" type="password" autoComplete="new-password" required />
        </label>
        <button type="submit" className="button" disabled={isSending}>
          {isSending ? "Resetting password ..." : "Reset"}
        </button>
      </form>
      <div className="auth-links">
        <a href="/login">Back</a>
      </div>
    </SharedAuthScreen>
  );
}
