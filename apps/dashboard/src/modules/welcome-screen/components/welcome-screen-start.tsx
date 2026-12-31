import { useSignOut } from "#/modules/login";

import { useFirstPage } from "../hooks";

type WelcomeScreenStartProps = { name: string };

export function WelcomeScreenStart({ name }: WelcomeScreenStartProps) {
  const signOut = useSignOut();
  const { failure, isSaving, start } = useFirstPage();

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="flex w-full max-w-xs flex-col items-center gap-8 text-center">
        <section className="flex flex-col items-center gap-4">
          <p className="tracking-wider">
            Hello <b>{name}</b>
          </p>
          <p>We are so excited to see you create cool things with us.</p>
        </section>
        {failure ? (
          <p className="error" role="alert">
            {failure}
          </p>
        ) : null}
        <button type="button" className="button" disabled={isSaving} onClick={start}>
          {isSaving ? "Creating profile ..." : "Continue"}
        </button>
        <button type="button" className="cancel" onClick={signOut}>
          Cancel
        </button>
      </div>
    </div>
  );
}
