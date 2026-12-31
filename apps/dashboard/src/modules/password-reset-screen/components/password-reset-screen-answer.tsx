import type { PasswordResetResult } from "../hooks";

type PasswordResetScreenAnswerProps = { result: PasswordResetResult | null; success: string };

export function PasswordResetScreenAnswer({ result, success }: PasswordResetScreenAnswerProps) {
  if (!result) return null;
  if ("refusal" in result) {
    return (
      <div className="auth-error" role="alert">
        <strong>Sorry, something went wrong.</strong>
        <p>{result.refusal}</p>
      </div>
    );
  }
  return (
    <output className="auth-success">
      <strong>Awesome!</strong>
      <p>{success}</p>
    </output>
  );
}
