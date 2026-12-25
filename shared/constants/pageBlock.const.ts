/** Vrste blokova koje osoba dodaje na javnu stranicu. */
export const BLOCK_TYPE = {
  HEADING: "heading",
  SUBHEADING: "subheading",
  TEXT: "text",
  IMAGE: "image",
  VIDEO: "video",
  YOUTUBE: "youtube",
  BUTTON: "button",
  CARDS: "cards",
  STATS: "stats",
  STEPS: "steps",
  FAQ: "faq",
  CHECKLIST: "checklist",
  TESTIMONIAL: "testimonial",
  BANNER: "banner",
  /** Objavljene kategorije i njihovi članci. */
  ARTICLES: "articles",
  QUIZ: "quiz",
  COLUMNS: "columns",
} as const;
export type BlockType = (typeof BLOCK_TYPE)[keyof typeof BLOCK_TYPE];

export const TEXT_ALIGN = { LEFT: "left", CENTER: "center", RIGHT: "right" } as const;
export type TextAlign = (typeof TEXT_ALIGN)[keyof typeof TEXT_ALIGN];

/** Razmak iznad i ispod bloka. */
export const BLOCK_SPACING = { NONE: "none", XS: "xs", SM: "sm", MD: "md", LG: "lg", XL: "xl" } as const;
export type BlockSpacing = (typeof BLOCK_SPACING)[keyof typeof BLOCK_SPACING];

/** Zaobljenost dugmeta u pikselima; najveća daje potpuno okrugle krajeve. */
export const BUTTON_RADIUS = { MIN: 0, MAX: 999 } as const;

/** Preko cijelog ekrana ili u širini sadržaja. */
export const BANNER_WIDTH = { FULL: "full", CONTAINED: "contained" } as const;

export const ICON_SHAPE = { SQUARE: "square", CIRCLE: "circle" } as const;

export const ICON_POSITION = { TOP_LEFT: "top-left", TOP_CENTER: "top-center", INLINE: "inline" } as const;

/** Veličina izabranog teksta; bez izbora je obična. */
export const TEXT_SIZE = { SMALL: "small", MEDIUM: "medium", LARGE: "large", XL: "xl" } as const;
export type TextSize = (typeof TEXT_SIZE)[keyof typeof TEXT_SIZE];

export const VIDEO_SIZE = { SMALL: "small", MEDIUM: "medium", LARGE: "large" } as const;
export type VideoSize = (typeof VIDEO_SIZE)[keyof typeof VIDEO_SIZE];

export const IMAGE_POSITION = { NONE: "none", LEFT: "left", RIGHT: "right" } as const;
export type ImagePosition = (typeof IMAGE_POSITION)[keyof typeof IMAGE_POSITION];

export const STEPS_DIRECTION = { VERTICAL: "vertical", HORIZONTAL: "horizontal" } as const;
export type StepsDirection = (typeof STEPS_DIRECTION)[keyof typeof STEPS_DIRECTION];

export const CONTENT_ICON = {
  STAR: "star",
  SPARKLES: "sparkles",
  ZAP: "zap",
  ROCKET: "rocket",
  LIGHTBULB: "lightbulb",
  TARGET: "target",
  TROPHY: "trophy",
  AWARD: "award",
  HEART: "heart",
  SMILE: "smile",
  THUMBS_UP: "thumbs-up",
  HAND_HEART: "hand-heart",
  HANDSHAKE: "handshake",
  USER_CHECK: "user-check",
  USERS: "users",
  GLOBE: "globe",
  MAP_PIN: "map-pin",
  COMPASS: "compass",
  FLAG: "flag",
  HOME: "home",
  BUILDING_2: "building-2",
  BRIEFCASE: "briefcase",
  GRADUATION_CAP: "graduation-cap",
  BOOK_OPEN: "book-open",
  PENCIL: "pencil",
  CHECK_CIRCLE: "check-circle",
  SHIELD: "shield",
  LOCK: "lock",
  KEY: "key",
  EYE: "eye",
  BELL: "bell",
  MESSAGE_CIRCLE: "message-circle",
  MAIL: "mail",
  PHONE: "phone",
  CALENDAR: "calendar",
  CLOCK: "clock",
  SEARCH: "search",
  SETTINGS: "settings",
  WRENCH: "wrench",
  CODE: "code",
  DATABASE: "database",
  CLOUD: "cloud",
  CPU: "cpu",
  WIFI: "wifi",
  CAMERA: "camera",
  MUSIC: "music",
  TRENDING_UP: "trending-up",
  BAR_CHART_2: "bar-chart-2",
  PIE_CHART: "pie-chart",
  DOLLAR_SIGN: "dollar-sign",
  CREDIT_CARD: "credit-card",
  SHOPPING_CART: "shopping-cart",
  GIFT: "gift",
  PACKAGE: "package",
  BOOKMARK: "bookmark",
  LAYERS: "layers",
  MEGAPHONE: "megaphone",
  LIFE_BUOY: "life-buoy",
  FLAME: "flame",
  SUN: "sun",
  LEAF: "leaf",
  TRASH_2: "trash-2",
} as const;
export type ContentIcon = (typeof CONTENT_ICON)[keyof typeof CONTENT_ICON];
/** Umjesto ikone može stajati emoji; jedan se sastoji i od više znakova. */
export const EMOJI_MAX_LENGTH = 16;

export const BLOCK_COUNT_MAX = 100;
/** Kartice, brojke, koraci, pitanja i stavke jednog bloka. */
export const BLOCK_ITEM_COUNT_MAX = 50;
export const COLUMN_COUNT = { MIN: 2, MAX: 3 } as const;
/** Lista u listi; dublje se na mobitelu ne može čitati. */
export const LIST_DEPTH_MAX = 3;

export const YOUTUBE_EMBED_ORIGIN = "https://www.youtube-nocookie.com";
