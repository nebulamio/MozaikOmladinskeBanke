import type { z } from "zod";
import type { updateProfileSchema } from "@shared/validation/account.schema";

/** Unos prije provjere, kako ga drži forma. */
export type ProfileFormInput = z.input<typeof updateProfileSchema>;
