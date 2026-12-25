import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { publicRoute, sessionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./auth.controller";

export const authRoutes: readonly RouteDefinition[] = [
  publicRoute("post", API_ROUTES.AUTH.REGISTER, controller.handleRegister),
  publicRoute("post", API_ROUTES.AUTH.VERIFY_EMAIL, controller.handleVerifyEmail),
  publicRoute("post", API_ROUTES.AUTH.RESEND_VERIFICATION, controller.handleResendVerification),
  publicRoute("post", API_ROUTES.AUTH.LOGIN, controller.handleLogin),
  publicRoute("post", API_ROUTES.AUTH.LOGOUT, controller.handleLogout),
  publicRoute("post", API_ROUTES.AUTH.FORGOT_PASSWORD, controller.handleForgotPassword),
  publicRoute("post", API_ROUTES.AUTH.RESET_PASSWORD, controller.handleResetPassword),
  publicRoute("post", API_ROUTES.AUTH.RESET_PASSWORD_BY_LINK, controller.handleResetPasswordByLink),
  publicRoute("post", API_ROUTES.AUTH.CHECK_RESET_LINK, controller.handleCheckResetLink),
  sessionRoute("get", API_ROUTES.AUTH.ME, controller.handleMe),
  sessionRoute("post", API_ROUTES.AUTH.PROFILE, controller.handleCompleteProfile),
];
