import type { ListResponse } from "@shared/api/listContract";
import type {
  EmailPreview,
  NotificationEmailDetails,
  NotificationEmailListItem,
  NotificationTemplateDetails,
  NotificationTemplateListItem,
  NotificationTemplateUpdate,
} from "@shared/api/notificationContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type {
  NotificationEmailListQuery,
  NotificationTemplateListQuery,
  TemplateTextInput,
} from "@shared/validation/notification.schema";
import { apiGet, apiPost, apiPut } from "../../api/apiClient";

const { NOTIFICATION_TEMPLATES, NOTIFICATION_EMAILS } = API_ROUTES;

export const fetchTemplates = (query: Partial<NotificationTemplateListQuery>) =>
  apiGet<ListResponse<NotificationTemplateListItem>>(NOTIFICATION_TEMPLATES.LIST, query);
export const fetchTemplate = (id: number) =>
  apiGet<NotificationTemplateDetails>(withId(NOTIFICATION_TEMPLATES.DETAILS, id));
export const updateTemplate = (id: number, update: NotificationTemplateUpdate) =>
  apiPut(withId(NOTIFICATION_TEMPLATES.DETAILS, id), update);
export const fetchTemplatePreview = (id: number, text: TemplateTextInput) =>
  apiPost<EmailPreview>(withId(NOTIFICATION_TEMPLATES.PREVIEW, id), text);

export const fetchSentEmails = (query: Partial<NotificationEmailListQuery>) =>
  apiGet<ListResponse<NotificationEmailListItem>>(NOTIFICATION_EMAILS.LIST, query);
export const fetchSentEmail = (id: number) => apiGet<NotificationEmailDetails>(withId(NOTIFICATION_EMAILS.DETAILS, id));
