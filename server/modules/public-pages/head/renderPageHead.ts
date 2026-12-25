import type { PageImage } from "@shared/validation/pageBlock.schema";
import { APP_NAME } from "@shared/constants/app.const";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { escapeHtml } from "../../../lib/escapeHtml";

const ROBOTS = { ALLOWED: "index, follow", FORBIDDEN: "noindex, nofollow" } as const;
const OG_LOCALE: Record<Locale, string> = { [LOCALES.BS]: "bs_BA", [LOCALES.EN]: "en_US" };
/** Znak platforme iz `client/public`: ikona kartice browsera i slika uz link stranice koja nema svoju. */
const SITE_ICON = { path: "/ob-icon.png", width: 201, height: 201 } as const;
const ORGANIZATION_PROFILES = [
  "https://mozaik.ba/",
  "https://www.facebook.com/MozaikFoundation",
  "https://www.instagram.com/mozaikfondacija/",
] as const;

/** Vrsta stranice za društvene mreže. */
export const OG_TYPE = { WEBSITE: "website", ARTICLE: "article" } as const;

export interface PageHead {
  title: string;
  description: string;
  socialTitle: string;
  socialDescription: string;
  image: PageImage | null;
  path: string;
  locale: Locale;
  /** Podaci o organizaciji idu samo na početnu stranicu. */
  isHome: boolean;
  /** Izostavljeno: obična stranica. */
  type?: (typeof OG_TYPE)[keyof typeof OG_TYPE];
}

const titleTag = (title: string) => `<title>${escapeHtml(title)}</title>`;
const robotsTag = (isAllowed: boolean) => `<meta name="robots" content="${isAllowed ? ROBOTS.ALLOWED : ROBOTS.FORBIDDEN}" />`;
const ICON_TAG = `<link rel="icon" type="image/png" href="${SITE_ICON.path}" />`;
/** Prazan podatak se izostavlja. */
const metaTag = (attribute: "name" | "property", key: string, value: string | number) =>
  value === "" ? "" : `<meta ${attribute}="${key}" content="${escapeHtml(String(value))}" />`;

/** Ekrani aplikacije i nepoznate adrese: pretraživač ih ne upisuje. */
export function renderPrivateHead(): string {
  return joinTags([ICON_TAG, titleTag(APP_NAME), robotsTag(false)]);
}

export function renderPageHead(head: PageHead, origin: string, isIndexingAllowed: boolean): string {
  const url = `${origin}${head.path}`;
  const image = head.image ? { ...head.image, path: withId(API_ROUTES.IMAGES.FILE, head.image.id) } : SITE_ICON;
  return joinTags([
    ICON_TAG,
    titleTag(head.title),
    metaTag("name", "description", head.description),
    robotsTag(isIndexingAllowed),
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    metaTag("property", "og:type", head.type ?? OG_TYPE.WEBSITE),
    metaTag("property", "og:site_name", APP_NAME),
    metaTag("property", "og:locale", OG_LOCALE[head.locale]),
    metaTag("property", "og:url", url),
    metaTag("property", "og:title", head.socialTitle),
    metaTag("property", "og:description", head.socialDescription),
    metaTag("property", "og:image", `${origin}${image.path}`),
    metaTag("property", "og:image:width", image.width),
    metaTag("property", "og:image:height", image.height),
    // Naslov, opis i sliku X čita iz `og:` oznaka.
    metaTag("name", "twitter:card", head.image ? "summary_large_image" : "summary"),
    head.isHome ? structuredData(origin, head.locale) : "",
  ]);
}

function structuredData(origin: string, locale: Locale): string {
  const url = `${origin}/`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: APP_NAME, url, logo: `${origin}${SITE_ICON.path}`, sameAs: ORGANIZATION_PROFILES },
      { "@type": "WebSite", name: APP_NAME, url, inLanguage: locale },
    ],
  };
  // `<` u tekstu bi mogao zatvoriti skriptu.
  return `<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`;
}

const joinTags = (tags: string[]) => tags.filter(Boolean).join("\n    ");
