import { SharedAuthScreen } from "#/modules/shared";

type SignUpScreenVerificationProps = { isVerified: boolean };

export function SignUpScreenVerification({ isVerified }: SignUpScreenVerificationProps) {
  return (
    <SharedAuthScreen>
      {isVerified ? (
        <output className="success">
          <strong className="tracking-wider">Awesome!</strong>
          <p>Account is now verified.</p>
        </output>
      ) : (
        <div className="error" role="alert">
          <strong className="tracking-wider">Sorry!</strong>
          <p>Account cannot be verified.</p>
          <p>Sign in with your email and password to get a new link.</p>
        </div>
      )}
      <div className="auth-links">
        <a href="/login">Back</a>
      </div>
    </SharedAuthScreen>
  );
}
