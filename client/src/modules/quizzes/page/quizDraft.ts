import type { QuizProgress } from "./answers";

/**
 * Započet kviz osobe koja je s njega otišla na prijavu, registraciju ili dopunu podataka. Samo u memoriji stranice:
 * odgovori su lični podatak, pa ne ostaju u browseru.
 */
const drafts = new Map<string, QuizProgress>();

export const saveDraft = (slug: string, progress: QuizProgress): void => void drafts.set(slug, progress);
export const getDraft = (slug: string): QuizProgress | undefined => drafts.get(slug);
export const clearDraft = (slug: string): void => void drafts.delete(slug);
