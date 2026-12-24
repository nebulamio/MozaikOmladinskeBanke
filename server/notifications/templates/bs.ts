import {
  AUTH_CODE_LENGTH,
  AUTH_CODE_PURPOSE,
  AUTH_CODE_TTL_MINUTES,
  PASSWORD_RESET_LINK_TTL_HOURS,
} from "@shared/constants/authCode.const";
import { NOTIFICATION_ACTION } from "@shared/constants/notification.const";
import type { DefaultTemplates } from "./defaultTemplate";

/** Tekst je prepisan iz šablona starog sistema; odstupanja su u docs/plan/03-faza-2-obavijesti.md, dio 1a. */
export const bs: DefaultTemplates = {
  [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: {
    subject: `Potvrdite vašu email adresu - {{platformName}}`,
    bodyHtml: [
      `<p style="font-size: 20px; font-weight: bold; margin: 0 0 14px 0;">Zdravo!</p>`,
      `<p>Dobrodošli na platformu {{platformName}}!</p>`,
      `<p>Da biste završili registraciju, unesite kod ispod u polje za verifikaciju:</p>`,
      `<div style="text-align: center; margin: 20px 0;"><div style="color: #666; font-size: 14px; margin-bottom: 10px;">Vaš verifikacijski kod:</div>`,
      `<div style="background-color: #f8f9fa; border: 2px dashed #6A1B9A; border-radius: 8px; padding: 15px; display: inline-block;"><div style="font-size: 24px; font-weight: bold; color: #6A1B9A; letter-spacing: 2px; font-family: monospace;">{{verificationCode}}</div></div></div>`,
      `<div style="background-color: #e3f2fd; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #2196f3;"><strong>⏰ Ovaj kod je valjan ${AUTH_CODE_TTL_MINUTES} minuta.</strong></div>`,
      `<div style="margin: 30px 0; border: none; border-top: 1px solid #eee;"></div>`,
      `<p style="color: #666; font-size: 14px;">Ako niste zatražili registraciju, možete zanemariti ovaj email.</p>`,
      `<p>Hvala vam što se pridružujete našoj zajednici!</p>`,
      `<p style="font-weight: bold;">{{platformName}}</p>`,
    ].join(""),
  },
  [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: {
    subject: `Kod za resetovanje lozinke - {{platformName}}`,
    bodyHtml: [
      `<p style="font-size: 20px; font-weight: bold; margin: 0 0 14px 0;">Resetovanje lozinke</p>`,
      `<p style="font-size: 1.1rem; line-height: 1.6; margin-top: 0;">Zdravo {{recipientName}},</p>`,
      `<p style="font-size: 1rem; line-height: 1.6; margin-bottom: 2rem; color: #4b5563;">Primili smo zahtjev za resetovanje lozinke za vaš {{platformName}} nalog.</p>`,
      `<p style="font-size: 1rem; line-height: 1.6; margin-bottom: 1rem; color: #4b5563; font-weight: 600;">Vaš kod za resetovanje lozinke je:</p>`,
      `<div style="text-align: center; margin: 2rem 0;"><div style="background: linear-gradient(120deg, #f3f4f6 0%, #e5e7eb 100%); border: 2px solid #6A1B9A; border-radius: 12px; padding: 1.5rem; display: inline-block;"><p style="font-size: 0.9rem; color: #6b7280; margin: 0 0 0.5rem 0; font-weight: 500;">Kod za verifikaciju:</p>`,
      `<div style="font-size: 2.5rem; font-weight: 700; color: #6A1B9A; letter-spacing: 0.5rem; font-family: 'Courier New', monospace;">{{resetCode}}</div></div></div>`,
      `<div style="border: 0; height: 1px; background-color: #e5e7eb; margin: 2rem 0;"></div>`,
      `<p style="font-size: 1rem; font-weight: 600; color: #374151; margin-bottom: 1rem;">Koraci za resetovanje:</p>`,
      `<ul style="font-size: 0.9rem; color: #6b7280; line-height: 1.6; margin-bottom: 1.5rem;">`,
      `<li style="margin-bottom: 0.5rem;">1. Idite na {{platformName}} login stranicu</li>`,
      `<li style="margin-bottom: 0.5rem;">2. Kliknite "Zaboravljena lozinka?"</li>`,
      `<li style="margin-bottom: 0.5rem;">3. Unesite ovaj ${AUTH_CODE_LENGTH[AUTH_CODE_PURPOSE.PASSWORD_RESET]}-cifren kod</li>`,
      `<li style="margin-bottom: 0.5rem;">4. Postavite novu lozinku</li>`,
      `</ul>`,
      `<div style="background-color: #fef3c7; border: 1px solid #fbbf24; border-radius: 6px; padding: 1rem; margin-bottom: 1rem;"><p style="font-size: 0.9rem; color: #92400e; margin: 0; font-weight: 500;">⏰ Ovaj kod je valjan ${AUTH_CODE_TTL_MINUTES} minuta.</p>`,
      `</div>`,
      `<p style="font-size: 0.9rem; line-height: 1.5; color: #6b7280; margin-bottom: 0;">Ako niste zatražili resetovanje lozinke, ignorišite ovaj email.</p>`,
      `<p style="font-size: 0.9rem; line-height: 1.5; color: #4b5563;">Srdačan pozdrav,<br><strong>{{platformName}} tim</strong></p>`,
    ].join(""),
  },
  [NOTIFICATION_ACTION.PASSWORD_RESET_BY_ADMIN]: {
    subject: `Resetovanje lozinke - {{platformName}}`,
    bodyHtml: [
      `<p style="font-size: 24px; font-weight: bold; margin: 0 0 16px 0; color: #333; margin: 0 0 30px 0; text-align: center;">Resetovanje lozinke</p>`,
      `<p>Pozdrav {{recipientName}},</p>`,
      `<p>Primili smo zahtjev za resetovanje lozinke za vaš nalog na platformi {{platformName}}. Kopirajte i zalijepite sljedeći link u vaš browser da kreirate novu lozinku:</p>`,
      `<p style="word-break: break-all; color: #666;">{{resetLink}}</p>`,
      `<p><strong>Važno:</strong> Ovaj link će biti važeći ${PASSWORD_RESET_LINK_TTL_HOURS} sata. Ako niste zatražili resetovanje lozinke, ignorišite ovaj email.</p>`,
    ].join(""),
  },
};
