import { SharedAuthScreen } from "#/modules/shared";

type SignUpScreenVerificationProps = { isVerified: boolean };

export function SignUpScreenVerification({ isVerified }: SignUpScreenVerificationProps) {
  return (
    <SharedAuthScreen>
      {isVerified ? (
        <output className="auth-success">
          <strong>Awesome!</strong>
          <p>Account is now verified.</p>
        </output>
      ) : (
        <div className="auth-error" role="alert">
          <strong>Sorry!</strong>
          <p>Account cannot be verified.</p>
          <p>Sign in with your email and password to get a new link.</p>
        </div>
      )}
      <a href="/login">Back</a>
    </SharedAuthScreen>
  );
}
