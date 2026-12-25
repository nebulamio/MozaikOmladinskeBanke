import type { NotificationPreferences, OwnProfile } from "@shared/api/accountContract";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import type {
  ChangePasswordInput,
  ConfirmPasswordInput,
  UpdateProfileInput,
} from "@shared/validation/account.schema";
import { apiGet, apiPostAction, apiPut } from "../../api/apiClient";

export const fetchOwnProfile = () => apiGet<OwnProfile>(API_ROUTES.ACCOUNT.PROFILE);
export const updateOwnProfile = (input: UpdateProfileInput) => apiPut(API_ROUTES.ACCOUNT.PROFILE, input);
export const fetchNotificationPreferences = () =>
  apiGet<NotificationPreferences>(API_ROUTES.ACCOUNT.NOTIFICATION_PREFERENCES);
export const updateNotificationPreferences = (input: NotificationPreferences) =>
  apiPut(API_ROUTES.ACCOUNT.NOTIFICATION_PREFERENCES, input);
export const changePassword = (input: ChangePasswordInput) => apiPostAction(API_ROUTES.ACCOUNT.CHANGE_PASSWORD, input);
export const deactivateAccount = (input: ConfirmPasswordInput) => apiPostAction(API_ROUTES.ACCOUNT.DEACTIVATE, input);
