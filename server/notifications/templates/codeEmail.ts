import type { Locale } from "@shared/constants/locale.const";

/** Tekst emaila s kodom; svaki jezik daje svoj za svaku akciju. */
export interface CodeEmailCopy {
  subject: string;
  greeting: string;
  intro: string;
  validity: string;
  ignore: string;
}

export interface CodeEmailData {
  to: string;
  /** Prazno dok email nije potvrđen: ime je tada mogao upisati bilo ko, pa bi email nosio tuđu poruku. */
  firstName: string | null;
  code: string;
  ttlMinutes: number;
}

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Ime upisuje osoba, pa ne smije postati HTML u emailu. */
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

export function renderCodeEmail(locale: Locale, copy: CodeEmailCopy, code: string): string {
  const paragraph = (text: string) => `<p style="margin:0 0 16px;line-height:1.5">${escapeHtml(text)}</p>`;
  return `<!doctype html>
<html lang="${locale}">
  <body style="margin:0;padding:24px;background:#eef4fa;font-family:Inter,Arial,sans-serif;color:#1c1917">
    <div style="max-width:480px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #cfe3f1;border-radius:10px">
      ${paragraph(copy.greeting)}
      ${paragraph(copy.intro)}
      <p style="margin:0 0 16px;padding:16px;text-align:center;font-size:28px;font-weight:700;letter-spacing:6px;color:#1d6491;background:#eef4fa;border-radius:8px">${escapeHtml(code)}</p>
      ${paragraph(copy.validity)}
      ${paragraph(copy.ignore)}
    </div>
  </body>
</html>`;
}
