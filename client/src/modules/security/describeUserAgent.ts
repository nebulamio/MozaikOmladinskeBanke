type Rule = readonly [pattern: RegExp, name: string];

// Redoslijed je važan: Edge i Opera u zapisu imaju i „Chrome“, a Chrome i „Safari“.
const BROWSERS: readonly Rule[] = [
  [/EdgA?\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/FxiOS\/|Firefox\//, "Firefox"],
  [/CriOS\/|Chrome\//, "Chrome"],
  [/Version\/[\d.]+.*Safari\//, "Safari"],
];
const SYSTEMS: readonly Rule[] = [
  [/Windows NT/, "Windows"],
  [/Android/, "Android"],
  [/iPhone|iPad|iPod/, "iOS"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];
const MOBILE_PATTERN = /Mobi|iPhone/;

const nameOf = (rules: readonly Rule[], userAgent: string) => rules.find(([pattern]) => pattern.test(userAgent))?.[1];

/** Kratak opis uređaja, npr. „Chrome · macOS“; za skripte i alate prva riječ zapisa. */
export function describeUserAgent(userAgent: string): { device: string; isMobile: boolean } {
  const known = [nameOf(BROWSERS, userAgent), nameOf(SYSTEMS, userAgent)].filter(Boolean);
  const device = known.length > 0 ? known.join(" · ") : (userAgent.split(/[\s/]/)[0] ?? userAgent);
  return { device, isMobile: MOBILE_PATTERN.test(userAgent) };
}
