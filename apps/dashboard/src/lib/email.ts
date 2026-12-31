const SENDER = { email: "noreply@lynkfire.com", name: "Lynkfire" };

export type EmailBinding = {
  readonly send: (message: {
    from: typeof SENDER;
    to: string;
    subject: string;
    text: string;
  }) => Promise<{ messageId: string }>;
};

export type SendEmail = (to: string, subject: string, text: string) => Promise<void>;

export const sendEmailOn =
  (binding: EmailBinding): SendEmail =>
  async (to, subject, text) => {
    await binding.send({ from: SENDER, to, subject, text });
  };
