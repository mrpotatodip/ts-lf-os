import type { SendEmail } from "#/lib/email";

export function sendVerificationLink(sendEmail: SendEmail, dashboardUrl: string, to: string, token: string) {
  const link = new URL("/verify-email", dashboardUrl);
  link.searchParams.set("token", token);
  const text = `Open this link to activate your Lynkfire account. It works for one hour.\n\n${link.href}\n`;
  return sendEmail(to, "Activate your Lynkfire account", text);
}
