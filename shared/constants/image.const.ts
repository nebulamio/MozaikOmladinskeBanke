/** Vrste slika koje se mogu dodati. SVG nije među njima, jer može nositi skriptu. */
export const IMAGE_UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_MAX_MEGABYTES = 10;
export const IMAGE_MAX_BYTES = IMAGE_MAX_MEGABYTES * 1024 * 1024;

/** Slike početnog sadržaja. Fajl je dio aplikacije, pa nisu u skladištu ni u tabeli `images`. */
export const BUILT_IN_IMAGE = {
  LANDING_GROUP: { id: "4871e7b1-0e27-413b-aa1b-455a4bfd6850", width: 1200, height: 798 },
} as const;
