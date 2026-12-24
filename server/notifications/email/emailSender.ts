import { z } from "zod";
import { postToBrevo } from "../../brevo/brevoClient";
import { env } from "../../config/env";

export interface Email {
  to: string;
  subject: string;
  html: string;
  /** Kratak tekst za konzolu u razvoju, kad se email ne šalje. */
  preview: string;
}

/** Vraća oznaku poruke kod pošiljaoca; `null` kad je nema. */
type EmailSender = (email: Email) => Promise<string | null>;

const brevoResponseSchema = z.object({ messageId: z.string() });

function createEmailSender(): EmailSender {
  const { BREVO_API_KEY: apiKey, APP_SENDER_EMAIL: senderEmail, APP_SENDER_NAME: senderName } = env;
  // Env shema u produkciji traži ključ, pa konzola radi samo u razvoju.
  if (apiKey === undefined) {
    return async ({ to, preview }) => {
      console.log(`[email not sent, BREVO_API_KEY is empty] to ${to}: ${preview}`);
      return null;
    };
  }
  return async ({ to, subject, html }) => {
    const response = await postToBrevo(apiKey, "/smtp/email", {
      sender: { email: senderEmail, name: senderName },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    });
    return brevoResponseSchema.safeParse(response).data?.messageId ?? null;
  };
}

export const sendEmail = createEmailSender();
