import { z } from "zod";

/** Stanje koje ekran prijave dobija kroz historiju browsera, bez podataka u URL-u. */
const signInStateSchema = z.object({ isVerificationInterrupted: z.boolean() });
type SignInState = z.infer<typeof signInStateSchema>;

export const VERIFICATION_INTERRUPTED: SignInState = { isVerificationInterrupted: true };

export function isVerificationInterrupted(historyState: unknown): boolean {
  return signInStateSchema.safeParse(historyState).data?.isVerificationInterrupted ?? false;
}
