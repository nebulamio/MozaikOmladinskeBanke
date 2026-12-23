import type { NotificationAction, NotificationEmailStatus } from "../constants/notification.const";
import type { TemplateTextInput } from "../validation/notification.schema";
import type { CurrentUser } from "./authContract";

export interface NotificationTemplateListItem {
  id: number;
  action: NotificationAction;
  subject: string;
  /** `null` = početni tekst, niko ga nije mijenjao. */
  lastChange: { at: string; firstName: string; lastName: string } | null;
}

export interface NotificationTemplateDetails extends TemplateTextInput {
  id: number;
  action: NotificationAction;
  version: number;
  /** Tekst iz starog sistema, za „Vrati početni tekst“. */
  initial: TemplateTextInput;
}

export type NotificationTemplateUpdate = TemplateTextInput & { version: number };

/** Email kakav bi osoba dobila, s podacima iz primjera. */
export interface EmailPreview {
  subject: string;
  html: string;
}

export interface NotificationEmailListItem {
  id: number;
  action: NotificationAction;
  person: CurrentUser;
  /** Adresa na koju je poslano; osoba danas može imati drugu. */
  email: string;
  subject: string;
  status: NotificationEmailStatus;
  createdAt: string;
}

export interface NotificationEmailDetails extends NotificationEmailListItem {
  bodyHtml: string;
  sentAt: string | null;
  lastError: string | null;
  providerMessageId: string | null;
}
