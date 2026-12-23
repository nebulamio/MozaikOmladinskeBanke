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
  COLUMNS: "columns",
} as const;
export type BlockType = (typeof BLOCK_TYPE)[keyof typeof BLOCK_TYPE];

export const TEXT_ALIGN = { LEFT: "left", CENTER: "center", RIGHT: "right" } as const;
export type TextAlign = (typeof TEXT_ALIGN)[keyof typeof TEXT_ALIGN];

/** Razmak iznad i ispod bloka. */
export const BLOCK_SPACING = { NONE: "none", SMALL: "small", MEDIUM: "medium", LARGE: "large" } as const;
export type BlockSpacing = (typeof BLOCK_SPACING)[keyof typeof BLOCK_SPACING];

/** Boje iz dizajna; slobodna boja ne bi garantovala čitljiv tekst. */
export const BLOCK_TONE = { BLUE: "blue", ORANGE: "orange", GREEN: "green", NEUTRAL: "neutral" } as const;
export type BlockTone = (typeof BLOCK_TONE)[keyof typeof BLOCK_TONE];

export const BUTTON_VARIANT = { PRIMARY: "primary", SECONDARY: "secondary" } as const;
export type ButtonVariant = (typeof BUTTON_VARIANT)[keyof typeof BUTTON_VARIANT];

export const VIDEO_SIZE = { SMALL: "small", MEDIUM: "medium", LARGE: "large" } as const;
export type VideoSize = (typeof VIDEO_SIZE)[keyof typeof VIDEO_SIZE];

export const IMAGE_POSITION = { NONE: "none", LEFT: "left", RIGHT: "right" } as const;
export type ImagePosition = (typeof IMAGE_POSITION)[keyof typeof IMAGE_POSITION];

export const STEPS_DIRECTION = { VERTICAL: "vertical", HORIZONTAL: "horizontal" } as const;
export type StepsDirection = (typeof STEPS_DIRECTION)[keyof typeof STEPS_DIRECTION];

export const CONTENT_ICON = {
  SHIELD: "shield",
  TARGET: "target",
  ROCKET: "rocket",
  IDEA: "idea",
  GROWTH: "growth",
  USER: "user",
  PEOPLE: "people",
  BUILDING: "building",
  GRADUATION: "graduation",
  BOOK: "book",
  CALENDAR: "calendar",
  CLOCK: "clock",
  MESSAGE: "message",
  MAIL: "mail",
  PHONE: "phone",
  LOCATION: "location",
  GLOBE: "globe",
  HEART: "heart",
  STAR: "star",
  TROPHY: "trophy",
  MONEY: "money",
  CHECK: "check",
  INFO: "info",
} as const;
export type ContentIcon = (typeof CONTENT_ICON)[keyof typeof CONTENT_ICON];

export const BLOCK_COUNT_MAX = 40;
/** Kartice, brojke, koraci, pitanja i stavke jednog bloka. */
export const BLOCK_ITEM_COUNT_MAX = 20;
export const COLUMN_COUNT = { MIN: 2, MAX: 3 } as const;
/** Lista u listi; dublje se na mobitelu ne može čitati. */
export const LIST_DEPTH_MAX = 3;

export const YOUTUBE_EMBED_ORIGIN = "https://www.youtube-nocookie.com";
