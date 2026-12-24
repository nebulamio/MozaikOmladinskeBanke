import type { cookieConsent as bsCookieConsent } from "../bs/cookieConsent";

export const cookieConsent: typeof bsCookieConsent = {
  title: "Cookies on this site",
  intro:
    "We use necessary cookies that make the site work (session, security). With your consent we also use analytics, marketing and functional cookies. You can change your choice at any time using the cookie button in the bottom right corner.",
  privacyPolicy: "Privacy policy",
  necessary: {
    title: "Necessary",
    description: "Required for signing in, security and the basic operation of the site. Always on.",
  },
  analytics: {
    title: "Analytics",
    description: "Help us understand how the site is used (Google Analytics, Microsoft Clarity).",
  },
  marketing: {
    title: "Marketing",
    description: "Used to measure campaigns and show relevant ads.",
  },
  preferences: {
    title: "Functional",
    description: "Remember additional settings and enable personalised content.",
  },
  saveChoice: "Save choice",
  rejectAll: "Reject all",
  acceptAll: "Accept all",
  settings: "Cookie settings",
};
