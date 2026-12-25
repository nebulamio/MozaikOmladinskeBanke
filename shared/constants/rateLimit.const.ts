/** `keyPrefix` je prefiks reda u `rate_limit_hits`; granice su iste kao u starom sistemu, osim gdje piše drugačije. */
export type RateLimitRule = { keyPrefix: string; max: number; windowMinutes: number };

const STANDARD_WINDOW_MINUTES = 15;
const DAY_MINUTES = 24 * 60;

export const RATE_LIMIT_RULE = {
  LOGIN_FAILED_PER_IP: { keyPrefix: "login_failed_ip", max: 30, windowMinutes: STANDARD_WINDOW_MINUTES },
  LOGIN_FAILED_PER_IP_EMAIL: { keyPrefix: "login_failed_ip_email", max: 10, windowMinutes: STANDARD_WINDOW_MINUTES },
  LOGIN_FAILED_PER_EMAIL: { keyPrefix: "login_failed_email", max: 100, windowMinutes: STANDARD_WINDOW_MINUTES },

  REGISTER_PER_IP: { keyPrefix: "register_ip", max: 10, windowMinutes: STANDARD_WINDOW_MINUTES },

  VERIFY_FAILED_PER_IP: { keyPrefix: "verify_failed_ip", max: 30, windowMinutes: STANDARD_WINDOW_MINUTES },
  VERIFY_FAILED_PER_IP_EMAIL: { keyPrefix: "verify_failed_ip_email", max: 5, windowMinutes: STANDARD_WINDOW_MINUTES },

  VERIFY_RESEND_PER_IP: { keyPrefix: "verify_resend_ip", max: 10, windowMinutes: STANDARD_WINDOW_MINUTES },
  VERIFY_RESEND_PER_EMAIL: { keyPrefix: "verify_resend_email", max: 3, windowMinutes: STANDARD_WINDOW_MINUTES },
  /** Nova granica: svaki kod nosi 5 pokušaja, pa broj kodova dnevno ograničava pogađanje šestocifrenog koda. */
  VERIFY_RESEND_PER_EMAIL_DAY: { keyPrefix: "verify_resend_email_day", max: 10, windowMinutes: DAY_MINUTES },
  /** Najranije minut poslije prethodnog koda; FE po ovome broji sekunde do novog slanja. */
  VERIFY_RESEND_COOLDOWN_PER_EMAIL: { keyPrefix: "verify_resend_cooldown", max: 1, windowMinutes: 1 },

  PASSWORD_FORGOT_PER_IP: { keyPrefix: "password_forgot_ip", max: 10, windowMinutes: STANDARD_WINDOW_MINUTES },
  PASSWORD_FORGOT_PER_USER_MINUTE: { keyPrefix: "password_forgot_user_minute", max: 1, windowMinutes: 1 },
  PASSWORD_FORGOT_PER_USER_HOUR: { keyPrefix: "password_forgot_user_hour", max: 5, windowMinutes: 60 },

  PASSWORD_RESET_PER_IP: { keyPrefix: "password_reset_ip", max: 30, windowMinutes: STANDARD_WINDOW_MINUTES },

  /** Provjera linka pri otvaranju; ne troši pokušaje za promjenu lozinke. */
  PASSWORD_RESET_LINK_CHECK_PER_IP: { keyPrefix: "password_reset_link_check_ip", max: 30, windowMinutes: STANDARD_WINDOW_MINUTES },

  /** Poruke podršci: prijavljenoj osobi se broji račun, posjetiocu IP. */
  SUPPORT_TICKET_PER_USER: { keyPrefix: "support_ticket_user", max: 5, windowMinutes: STANDARD_WINDOW_MINUTES },
  SUPPORT_TICKET_PER_IP: { keyPrefix: "support_ticket_ip", max: 5, windowMinutes: STANDARD_WINDOW_MINUTES },
  /** Predaja kviza: prijavljenoj osobi se broji račun, posjetiocu IP. */
  QUIZ_SUBMIT_PER_USER: { keyPrefix: "quiz_submit_user", max: 60, windowMinutes: 10 },
  QUIZ_SUBMIT_PER_IP: { keyPrefix: "quiz_submit_ip", max: 60, windowMinutes: 10 },
  /** Odgovor otkriva da li email ima račun, pa je granica niska. */
  QUIZ_EMAIL_CHECK_PER_IP: { keyPrefix: "quiz_email_check_ip", max: 10, windowMinutes: 1 },
  /**
   * Provjera emaila i predaja posjetioca zajedno, jer obje otkrivaju da li email ima račun. Granica je šira od
   * ostalih po IP adresi: cijela škola može popunjavati kviz iza jedne, a jedno popunjavanje troši dva pokušaja.
   */
  QUIZ_VISITOR_PER_IP_HOUR: { keyPrefix: "quiz_visitor_ip_hour", max: 300, windowMinutes: 60 },
  /** Pogrešna lozinka pri promjeni lozinke i deaktivaciji, zajedno po osobi. */
  ACCOUNT_PASSWORD_FAILED_PER_USER: {
    keyPrefix: "account_password_failed_user",
    max: 10,
    windowMinutes: STANDARD_WINDOW_MINUTES,
  },
} as const satisfies Record<string, RateLimitRule>;
