import { SUPPORT_TICKET_CATEGORY, type SupportTicketCategory } from "@shared/constants/support.const";
import { HELP_ARTICLE, HELP_VIEW, type HelpArticleKey, type HelpArticleText, type HelpView } from "../../../modules/help/help.const";

export const help = {
  title: "Help",
  views: "Help sections",
  view: {
    [HELP_VIEW.GETTING_STARTED]: "Getting started",
    [HELP_VIEW.TROUBLESHOOTING]: "Troubleshooting",
    [HELP_VIEW.CONTACT]: "Contact us",
  } satisfies Record<HelpView, string>,
  article: {
    [HELP_ARTICLE.ACCOUNT_SETUP]: {
      title: "How do I create an account?",
      steps: [
        "Click “Register” in the top right corner.",
        "Enter your first name, last name, email and password, then confirm the password.",
        "Enter your phone number, city, date of birth and gender, and answer the question about belonging to groups.",
        "Accept the Terms of Use and the Privacy Policy and click “Register”.",
        "A confirmation code arrives by email. Enter it on the page that opens after registration.",
      ],
      note: "You can't sign in without a confirmed email. If the code doesn't arrive, check your spam folder too.",
    },
    [HELP_ARTICLE.LOGIN_ISSUES]: {
      title: "I can't sign in",
      points: [
        { label: "Check your email and password:", text: "make sure they are correct." },
        { label: "New password:", text: "on the sign-in page click “Forgot password?”." },
        { label: "Clear the cache:", text: "delete the browser's cookies and cache." },
        { label: "Another browser:", text: "try a different browser." },
      ],
      note: "If nothing helps, write to us through “Contact us”. You don't need to be signed in for that.",
    },
  } satisfies Record<HelpArticleKey, HelpArticleText>,
  category: {
    [SUPPORT_TICKET_CATEGORY.GENERAL]: "General",
    [SUPPORT_TICKET_CATEGORY.TECHNICAL]: "Technical support",
    [SUPPORT_TICKET_CATEGORY.PROFILE]: "Account and profile",
    [SUPPORT_TICKET_CATEGORY.GRANTS]: "Grant applications",
    [SUPPORT_TICKET_CATEGORY.BILLING]: "Payments and finance",
    [SUPPORT_TICKET_CATEGORY.DONATIONS]: "Donations and crowdfunding",
  } satisfies Record<SupportTicketCategory, string>,
  contact: {
    email: "Email",
    emailHint: "The reply is sent to this address.",
    emailLocked: "The reply is sent to your account email.",
    category: "Category",
    categoryNone: "No choice (General)",
    subject: "Subject",
    message: "Message",
    attachments: "Images",
    attachmentsHint:
      "Up to {{supportAttachmentMaxCount}} images (JPG, PNG or WebP), at most {{supportAttachmentMaxMegabytes}} MB each, e.g. a screenshot of the error. Video can't be attached: upload it to e.g. Google Drive or YouTube and paste the link into the message.",
    addAttachments: "Add images",
    removeAttachment: "Remove image {{name}}",
    attachmentsAdded: "Images added: {{count}}.",
    attachmentRemoved: "Image {{name}} was removed.",
    honeypot: "Do not fill in this field",
    submit: "Send message",
    sent: "The message was sent.",
  },
};
