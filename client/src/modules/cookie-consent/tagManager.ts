import { TAG_MANAGER_META_NAME, TAG_MANAGER_ORIGIN } from "@shared/constants/tagManager.const";
import { CONSENT_CATEGORIES, type ConsentChoice } from "./cookieConsent.const";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** Imena koja očekuju oznake u Tag Manageru; ista su kao u starom sistemu. */
const TAG_EVENT = {
  START: "gtm.js",
  CONSENT_UPDATE: "cookie_consent_update",
  PAGE_VIEW: "page_view",
  USER_IDENTIFIED: "user_identified",
} as const;

/** Vrsta oznaka u koju Tag Manager svrstava alate izvan Googlea, npr. Meta piksel. */
const THIRD_PARTY_TAGS = "sandboxedScripts";

const toState = (isGranted: boolean) => (isGranted ? "granted" : "denied");

/** Izbor s kojim je skripta učitana; `null` dok nije učitana. */
let loadedChoice: ConsentChoice | null = null;

function push(entry: unknown): void {
  window.dataLayer ??= [];
  window.dataLayer.push(entry);
}

/** Google Consent Mode prepoznaje samo objekat `arguments`, ne običan niz. */
function pushConsent(_command: "consent", _action: "default", _state: Record<string, string>): void {
  push(arguments);
}

export function isTrackingAllowed({ analytics, marketing }: ConsentChoice): boolean {
  return analytics || marketing;
}

/** Učitana skripta se ne može ugasiti niti joj se naknadno mogu odblokirati alati; novi izbor važi tek na novoj stranici. */
export function needsReload(choice: ConsentChoice): boolean {
  const loaded = loadedChoice;
  return loaded !== null && CONSENT_CATEGORIES.some((category) => loaded[category] !== choice[category]);
}

/** Učitava Tag Manager jednom, i to tek uz pristanak; do tada Googleu i drugima ne ide ništa. */
export function loadTagManager(choice: ConsentChoice): void {
  const id = document.querySelector<HTMLMetaElement>(`meta[name="${TAG_MANAGER_META_NAME}"]`)?.content;
  if (loadedChoice || !id || !isTrackingAllowed(choice)) return;
  loadedChoice = choice;

  const { analytics, marketing, preferences } = choice;
  pushConsent("consent", "default", {
    ad_storage: toState(marketing),
    ad_user_data: toState(marketing),
    ad_personalization: toState(marketing),
    analytics_storage: toState(analytics),
    functionality_storage: toState(preferences),
    personalization_storage: toState(preferences),
    security_storage: toState(true),
  });
  // Meta piksel u Tag Manageru nema uslov za saglasnost, pa ga bez marketinške zaustavlja aplikacija.
  if (!marketing) push({ "gtm.blocklist": [THIRD_PARTY_TAGS] });
  push({ "gtm.start": Date.now(), event: TAG_EVENT.START });
  push({
    event: TAG_EVENT.CONSENT_UPDATE,
    consent_analytics: toState(analytics),
    consent_marketing: toState(marketing),
    consent_preferences: toState(preferences),
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `${TAG_MANAGER_ORIGIN}/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

export function trackPageView(path: string): void {
  if (loadedChoice) push({ event: TAG_EVENT.PAGE_VIEW, page_path: path });
}

export function trackUser(userId: number): void {
  if (loadedChoice) push({ event: TAG_EVENT.USER_IDENTIFIED, user_id: String(userId) });
}
