import { z } from "zod";

// -----
// Names a route of the website or the dashboard uses, or is likely to. A name
// with a hyphen or a dot needs no entry: no new Username may hold one.
// -----
const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "assets",
  "badge",
  "dashboard",
  "db",
  "default",
  "forgot_password",
  "login",
  "prototype",
  "register",
  "verify_email",
  "verify_reset_password",
  "website",
]);

export const NewUsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((name) => name.replaceAll(" ", "_"))
  .pipe(
    z
      .string()
      .min(1, "Enter a Username")
      .max(50, "Use 50 characters or fewer")
      .regex(/^[a-z0-9_]*$/, "Use only letters, numbers and _")
      .refine((name) => !RESERVED_USERNAMES.has(name), "That Username is not allowed"),
  );

// -----
// A Username the Account already holds keeps its spelling, capitals included.
// -----
export const KeptUsernameSchema = z
  .string()
  .max(50)
  .regex(/^[\w-]+$/)
  .refine((name) => !RESERVED_USERNAMES.has(name.toLowerCase()));

const PASSWORD_LENGTH = "Use a password of 8 to 128 characters";

export const NewPasswordSchema = z.string().min(8, PASSWORD_LENGTH).max(128, PASSWORD_LENGTH);

export const SignUpBodySchema = z.object({
  inviteCode: z.string().trim().min(1, "Enter your Invite code"),
  username: NewUsernameSchema,
  email: z.email("Enter a valid email").toLowerCase(),
  password: NewPasswordSchema,
});

export const SignUpSchema = z.object({ emailSent: z.boolean() });

export type SignUp = z.infer<typeof SignUpSchema>;

export type NewUsername = z.infer<typeof NewUsernameSchema>;

export type NewPassword = z.infer<typeof NewPasswordSchema>;

export type SignUpBody = z.infer<typeof SignUpBodySchema>;
