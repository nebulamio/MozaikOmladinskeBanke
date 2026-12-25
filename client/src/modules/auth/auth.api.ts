import type { CurrentUser, RegisterResponse } from "@shared/api/authContract";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import type {
  CompleteProfileInput,
  LoginInput,
  RegisterInput,
  ResetPasswordByLinkInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "@shared/validation/auth.schema";
import { apiGet, apiPost, apiPostAction } from "../../api/apiClient";
import { hasErrorKey } from "../../api/apiError";

/** `null` znači da osoba nije prijavljena; to je stanje, a ne greška. */
export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  try {
    return await apiGet<CurrentUser>(API_ROUTES.AUTH.ME);
  } catch (error) {
    if (hasErrorKey(error, ErrorKey.AUTH.NOT_AUTHENTICATED)) return null;
    throw error;
  }
}

export const register = (input: RegisterInput) => apiPost<RegisterResponse>(API_ROUTES.AUTH.REGISTER, input);
export const signIn = (input: LoginInput) => apiPost<CurrentUser>(API_ROUTES.AUTH.LOGIN, input);
export const verifyEmail = (input: VerifyEmailInput) => apiPost<CurrentUser>(API_ROUTES.AUTH.VERIFY_EMAIL, input);
export const resendVerification = (email: string) => apiPostAction(API_ROUTES.AUTH.RESEND_VERIFICATION, { email });
export const requestPasswordReset = (email: string) => apiPostAction(API_ROUTES.AUTH.FORGOT_PASSWORD, { email });
export const resetPassword = (input: ResetPasswordInput) => apiPostAction(API_ROUTES.AUTH.RESET_PASSWORD, input);
export const resetPasswordByLink = (input: ResetPasswordByLinkInput) =>
  apiPostAction(API_ROUTES.AUTH.RESET_PASSWORD_BY_LINK, input);
export const checkResetLink = (token: string) => apiPostAction(API_ROUTES.AUTH.CHECK_RESET_LINK, { token });
export const completeProfile = (input: CompleteProfileInput) => apiPost<CurrentUser>(API_ROUTES.AUTH.PROFILE, input);
export const signOut = () => apiPostAction(API_ROUTES.AUTH.LOGOUT);
