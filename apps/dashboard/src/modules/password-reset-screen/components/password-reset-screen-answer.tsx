import type { PasswordResetResult } from "../hooks";

type PasswordResetScreenAnswerProps = { result: PasswordResetResult | null; success: string };

export function PasswordResetScreenAnswer({ result, success }: PasswordResetScreenAnswerProps) {
  if (!result) return null;
  if ("refusal" in result) {
    return (
      <div className="error mb-4" role="alert">
        <strong className="tracking-wider">Sorry, something went wrong.</strong>
        <p>{result.refusal}</p>
      </div>
    );
  }
  return (
    <output className="success mb-4">
      <strong className="tracking-wider">Awesome!</strong>
      <p>{success}</p>
    </output>
  );
}
