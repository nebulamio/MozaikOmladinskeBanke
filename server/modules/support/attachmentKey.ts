/** Ključ s prefiksom ne može biti id javne slike, pa ruta za slike nikad ne vrati sliku iz poruke. */
const STORAGE_KEY_PREFIX = "support-";

export const attachmentStorageKey = (attachmentId: string) => `${STORAGE_KEY_PREFIX}${attachmentId}`;
