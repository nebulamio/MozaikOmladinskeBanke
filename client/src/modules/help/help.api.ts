import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { SUPPORT_FORM_FIELD } from "@shared/constants/support.const";
import type { SupportTicketInput } from "@shared/validation/support.schema";
import { apiPostForm } from "../../api/apiClient";

interface SupportTicketDraft {
  input: SupportTicketInput;
  attachments: readonly File[];
  honeypot: string;
}

export async function sendSupportTicket({ input, attachments, honeypot }: SupportTicketDraft): Promise<void> {
  const form = new FormData();
  for (const [field, value] of Object.entries(input)) form.set(field, value);
  form.set(SUPPORT_FORM_FIELD.HONEYPOT, honeypot);
  for (const file of attachments) form.append(SUPPORT_FORM_FIELD.ATTACHMENTS, file);
  await apiPostForm(API_ROUTES.SUPPORT.TICKETS, form);
}
