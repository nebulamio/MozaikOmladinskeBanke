import { AUTH_CODE_LENGTH, AUTH_CODE_PURPOSE, AUTH_CODE_TTL_MINUTES } from "@shared/constants/authCode.const";
import { NOTIFICATION_ACTION } from "@shared/constants/notification.const";
import { escapeHtml } from "../email/escapeHtml";
import type { DefaultTemplates } from "./defaultTemplate";

/** Prevod bosanskih šablona. */
export const en: DefaultTemplates = {
  [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: (appName) => ({
    subject: `Confirm your email address - ${appName}`,
    bodyHtml: [
      `<p style="font-size: 20px; font-weight: bold; margin: 0 0 14px 0;">Hello!</p>`,
      `<p>Welcome to ${escapeHtml(appName)}!</p>`,
      `<p>To complete your registration, enter the code below in the verification field:</p>`,
      `<div style="text-align: center; margin: 20px 0;"><div style="color: #666; font-size: 14px; margin-bottom: 10px;">Your verification code:</div>`,
      `<div style="background-color: #f8f9fa; border: 2px dashed #6A1B9A; border-radius: 8px; padding: 15px; display: inline-block;"><div style="font-size: 24px; font-weight: bold; color: #6A1B9A; letter-spacing: 2px; font-family: monospace;">{{verificationCode}}</div></div></div>`,
      `<div style="background-color: #e3f2fd; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #2196f3;"><strong>⏰ This code is valid for ${AUTH_CODE_TTL_MINUTES} minutes.</strong></div>`,
      `<div style="margin: 30px 0; border: none; border-top: 1px solid #eee;"></div>`,
      `<p style="color: #666; font-size: 14px;">If you did not request this registration, you can ignore this email.</p>`,
      `<p>Thank you for joining our community!</p>`,
      `<p style="font-weight: bold;">${escapeHtml(appName)}</p>`,
    ].join(""),
  }),
  [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: (appName) => ({
    subject: `Password reset code - ${appName}`,
    bodyHtml: [
      `<p style="font-size: 20px; font-weight: bold; margin: 0 0 14px 0;">Password reset</p>`,
      `<p style="font-size: 1.1rem; line-height: 1.6; margin-top: 0;">Hello {{recipientName}},</p>`,
      `<p style="font-size: 1rem; line-height: 1.6; margin-bottom: 2rem; color: #4b5563;">We received a request to reset the password for your ${escapeHtml(appName)} account.</p>`,
      `<p style="font-size: 1rem; line-height: 1.6; margin-bottom: 1rem; color: #4b5563; font-weight: 600;">Your password reset code is:</p>`,
      `<div style="text-align: center; margin: 2rem 0;"><div style="background: linear-gradient(120deg, #f3f4f6 0%, #e5e7eb 100%); border: 2px solid #6A1B9A; border-radius: 12px; padding: 1.5rem; display: inline-block;"><p style="font-size: 0.9rem; color: #6b7280; margin: 0 0 0.5rem 0; font-weight: 500;">Verification code:</p>`,
      `<div style="font-size: 2.5rem; font-weight: 700; color: #6A1B9A; letter-spacing: 0.5rem; font-family: 'Courier New', monospace;">{{resetCode}}</div></div></div>`,
      `<div style="border: 0; height: 1px; background-color: #e5e7eb; margin: 2rem 0;"></div>`,
      `<p style="font-size: 1rem; font-weight: 600; color: #374151; margin-bottom: 1rem;">Steps to reset:</p>`,
      `<ul style="font-size: 0.9rem; color: #6b7280; line-height: 1.6; margin-bottom: 1.5rem;">`,
      `<li style="margin-bottom: 0.5rem;">1. Go to the ${escapeHtml(appName)} login page</li>`,
      `<li style="margin-bottom: 0.5rem;">2. Click "Forgot password?"</li>`,
      `<li style="margin-bottom: 0.5rem;">3. Enter this ${AUTH_CODE_LENGTH[AUTH_CODE_PURPOSE.PASSWORD_RESET]}-digit code</li>`,
      `<li style="margin-bottom: 0.5rem;">4. Set a new password</li>`,
      `</ul>`,
      `<div style="background-color: #fef3c7; border: 1px solid #fbbf24; border-radius: 6px; padding: 1rem; margin-bottom: 1rem;"><p style="font-size: 0.9rem; color: #92400e; margin: 0; font-weight: 500;">⏰ This code is valid for ${AUTH_CODE_TTL_MINUTES} minutes.</p>`,
      `</div>`,
      `<p style="font-size: 0.9rem; line-height: 1.5; color: #6b7280; margin-bottom: 0;">If you did not request a password reset, ignore this email.</p>`,
      `<p style="font-size: 0.9rem; line-height: 1.5; color: #4b5563;">Kind regards,<br><strong>The ${escapeHtml(appName)} team</strong></p>`,
    ].join(""),
  }),
};
