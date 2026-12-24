import type { Locale } from "@shared/constants/locale.const";
import { LOCALES } from "@shared/constants/locale.const";
import { escapeHtml } from "../../lib/escapeHtml";

/** Početni izgled emaila iz starog sistema (`emailSettings.const.ts`). */
const HEADER_COLOR = "#f97316";
const HEADER_TEXT_COLOR = "#ffffff";

/** Podnožje emailova o računu: to nisu obavijesti koje se isključuju u profilu. */
const ACCOUNT_FOOTER: Record<Locale, (appName: string) => readonly string[]> = {
  [LOCALES.BS]: (appName) => [
    `Ovu poruku ste primili jer je zatražena radnja za vaš nalog na platformi ${appName}.`,
    "Ako to niste bili vi, zanemarite ovaj email.",
  ],
  [LOCALES.EN]: (appName) => [
    `You received this message because an action was requested for your account on ${appName}.`,
    "If this was not you, ignore this email.",
  ],
};

/** Okvir emaila: zaglavlje s imenom, tekst šablona i podnožje. */
export function wrapInLayout(bodyHtml: string, appName: string, locale: Locale): string {
  const footer = ACCOUNT_FOOTER[locale](appName).map(escapeHtml).join("<br />");
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: Arial, Helvetica, sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%; background-color: #f3f4f6;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="background-color: ${HEADER_COLOR}; padding: 24px 32px;">
              <span style="font-size: 20px; font-weight: 700; color: ${HEADER_TEXT_COLOR}; letter-spacing: -0.01em;">${escapeHtml(appName)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%;">
                <tr><td style="padding: 0 0 24px 0; font-size: 15px; color: #374151; line-height: 1.7;">${bodyHtml}</td></tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; font-size: 13px; color: #9ca3af; line-height: 1.5;">${footer}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
