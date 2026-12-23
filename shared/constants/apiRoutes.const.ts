/** Sve API rute žive pod ovim prefiksom; ostale putanje pripadaju klijentu. */
export const API_PREFIX = "/api";

const AUTH_PREFIX = `${API_PREFIX}/auth`;

export const API_ROUTES = {
  AUTH: {
    REGISTER: `${AUTH_PREFIX}/register`,
    LOGIN: `${AUTH_PREFIX}/login`,
    LOGOUT: `${AUTH_PREFIX}/logout`,
    ME: `${AUTH_PREFIX}/me`,
    VERIFY_EMAIL: `${AUTH_PREFIX}/verify-email`,
    RESEND_VERIFICATION: `${AUTH_PREFIX}/verify-email/resend`,
    FORGOT_PASSWORD: `${AUTH_PREFIX}/password/forgot`,
    RESET_PASSWORD: `${AUTH_PREFIX}/password/reset`,
  },
} as const;
