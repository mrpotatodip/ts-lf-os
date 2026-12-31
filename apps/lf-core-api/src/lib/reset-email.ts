import type { SendEmail } from "#/lib/email";

export function sendResetLink(sendEmail: SendEmail, dashboardUrl: string, to: string, token: string) {
  const link = new URL("/verify-reset-password", dashboardUrl);
  link.searchParams.set("token", token);
  const text = `Open this link to set a new Lynkfire password. It works once, for one hour.\n\n${link.href}\n`;
  return sendEmail(to, "Reset your Lynkfire password", text);
}
