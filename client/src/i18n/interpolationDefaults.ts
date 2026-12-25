import { ARTICLE_CATEGORY_SORT_ORDER } from "@shared/constants/article.const";
import { AUTH_CODE_TTL_MINUTES } from "@shared/constants/authCode.const";
import { BANK_FOUNDED_YEAR_MAX, BANK_FOUNDED_YEAR_MIN, BANK_YEARS_AHEAD } from "@shared/constants/bank.const";
import {
  CALL_AGE_MAX,
  CALL_AGE_MIN,
  CALL_REPORT_DEADLINE_DAYS_MAX,
  CALL_REPORT_DEADLINE_DAYS_MIN,
  CALL_TEAM_MEMBERS_MAX,
  CALL_TEAM_MEMBERS_MIN,
} from "@shared/constants/call.const";
import { AUTO_BLOCK_STATS_HOURS, IP_AUTO_BLOCK } from "@shared/constants/ipAccess.const";
import { IMAGE_MAX_MEGABYTES } from "@shared/constants/image.const";
import { PASSWORD_MIN_LENGTH } from "@shared/constants/password.const";
import {
  QUIZ_ANSWER_SCORE_MAX,
  QUIZ_ANSWER_SCORE_MIN,
  QUIZ_BIG_FIVE_ELIMINATING_POSITION,
} from "@shared/constants/quiz.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import {
  SUPPORT_ATTACHMENT_MAX_COUNT,
  SUPPORT_ATTACHMENT_MAX_MEGABYTES,
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_MESSAGE_MIN_LENGTH,
  SUPPORT_NOTES_MAX_LENGTH,
  SUPPORT_SUBJECT_MAX_LENGTH,
  SUPPORT_SUBJECT_MIN_LENGTH,
} from "@shared/constants/support.const";
import { SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import { REGISTRATION_MIN_AGE_YEARS } from "@shared/constants/user.const";

/** Vrijednosti dostupne svakoj poruci kao `{{ime}}`; granice dolaze iz istih konstanti kao validacija. */
export const INTERPOLATION_DEFAULTS = {
  minAge: REGISTRATION_MIN_AGE_YEARS,
  foundedYearMin: BANK_FOUNDED_YEAR_MIN,
  foundedYearMax: BANK_FOUNDED_YEAR_MAX,
  bankYearsAhead: BANK_YEARS_AHEAD,
  callTeamMembersMin: CALL_TEAM_MEMBERS_MIN,
  callTeamMembersMax: CALL_TEAM_MEMBERS_MAX,
  callAgeMin: CALL_AGE_MIN,
  callAgeMax: CALL_AGE_MAX,
  callReportDaysMin: CALL_REPORT_DEADLINE_DAYS_MIN,
  callReportDaysMax: CALL_REPORT_DEADLINE_DAYS_MAX,
  articleSortOrderMin: ARTICLE_CATEGORY_SORT_ORDER.MIN,
  articleSortOrderMax: ARTICLE_CATEGORY_SORT_ORDER.MAX,
  quizBigFiveAnswersMin: QUIZ_BIG_FIVE_ELIMINATING_POSITION,
  quizScoreMin: QUIZ_ANSWER_SCORE_MIN,
  quizScoreMax: QUIZ_ANSWER_SCORE_MAX,
  imageMaxMegabytes: IMAGE_MAX_MEGABYTES,
  passwordMinLength: PASSWORD_MIN_LENGTH,
  codeTtlMinutes: AUTH_CODE_TTL_MINUTES,
  verifyWaitMinutes: RATE_LIMIT_RULE.VERIFY_FAILED_PER_IP_EMAIL.windowMinutes,
  supportSubjectMin: SUPPORT_SUBJECT_MIN_LENGTH,
  supportSubjectMax: SUPPORT_SUBJECT_MAX_LENGTH,
  supportMessageMin: SUPPORT_MESSAGE_MIN_LENGTH,
  supportMessageMax: SUPPORT_MESSAGE_MAX_LENGTH,
  supportNotesMax: SUPPORT_NOTES_MAX_LENGTH,
  supportAttachmentMaxCount: SUPPORT_ATTACHMENT_MAX_COUNT,
  supportAttachmentMaxMegabytes: SUPPORT_ATTACHMENT_MAX_MEGABYTES,
  autoBlockStatsHours: AUTO_BLOCK_STATS_HOURS,
  securityStatsDays: SECURITY_STATS_DAYS,
  autoBlockWindowMinutes: IP_AUTO_BLOCK.WINDOW_MINUTES,
} as const;
