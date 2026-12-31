import type { SignUpBody } from "@repo/contracts";
import { signUp, type SignUpRefusal } from "@repo/db";
import { createEmailVerificationToken } from "better-auth/api";
import { hashPassword } from "better-auth/crypto";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused, storageCall } from "#/lib/effect-runner";
import { sendVerificationLink } from "#/lib/verification-email";

const REFUSALS = {
  "code-unknown": { status: 400, code: "CODE_NOT_VALID", message: "That Invite code is not valid" },
  "code-used": { status: 400, code: "CODE_USED", message: "That Invite code has already been used" },
  "username-taken": { status: 409, code: "USERNAME_TAKEN", message: "That Username is taken" },
  "email-taken": { status: 409, code: "EMAIL_TAKEN", message: "That email is already in use" },
} as const satisfies Record<SignUpRefusal, { status: number; code: string; message: string }>;

export const signUpSvc = (deps: AppDeps, body: SignUpBody): Effect.Effect<{ emailSent: boolean }, DbError | Refused> =>
  Effect.gen(function* () {
    const passwordHash = yield* storageCall(() => hashPassword(body.password));
    const { inviteCode, username, email } = body;
    const outcome = yield* dbQuery(() => deps.db((on) => signUp(on, { inviteCode, username, email, passwordHash })));
    if (outcome !== "created") return yield* new Refused(REFUSALS[outcome]);
    const { auth } = deps;
    const token = yield* storageCall(() => createEmailVerificationToken(auth.secret, email));
    // -----
    // The Account exists whether or not the email goes out: a failed send is
    // answered, not failed, and signing in sends a new link.
    // -----
    const emailSent = yield* Effect.promise(() =>
      sendVerificationLink(auth.sendEmail, auth.url, email, token).then(
        () => true,
        () => false,
      ),
    );
    return { emailSent };
  });
