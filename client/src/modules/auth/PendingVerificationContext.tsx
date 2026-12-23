import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useCurrentUser } from "./useCurrentUser";

export interface PendingVerification {
  email: string;
  password: string;
  /**
   * Kad je kod sigurno poslan; od toga teče razmak do novog. `null` poslije prijave na nepotvrđen račun:
   * server tada zbog granica možda nije poslao novi kod, a u odgovoru to ne javlja.
   */
  codeSentAt: number | null;
}

interface PendingVerificationValue {
  pending: PendingVerification | null;
  startVerification: (verification: PendingVerification) => void;
  markCodeSent: () => void;
}

const PendingVerificationContext = createContext<PendingVerificationValue | null>(null);

/**
 * Potvrda emaila traži i lozinku. Drži se samo u memoriji, nikad u storage-u ni u URL-u:
 * poslije osvježavanja stranice osoba se prvo prijavi.
 */
export function PendingVerificationProvider({ children }: { children: ReactNode }) {
  const { data: user } = useCurrentUser();
  const [pending, setPending] = useState<PendingVerification | null>(null);

  const startVerification = useCallback((verification: PendingVerification) => {
    // Upis mora završiti prije prelaska na ekran potvrde: bez podataka bi taj ekran vratio osobu na prijavu.
    flushSync(() => setPending(verification));
  }, []);
  const markCodeSent = useCallback(
    () => setPending((current) => current && { ...current, codeSentAt: Date.now() }),
    [],
  );

  // Prijavljenoj osobi lozinka više ne treba.
  useEffect(() => {
    if (user) setPending(null);
  }, [user]);

  const value = useMemo(
    () => ({ pending, startVerification, markCodeSent }),
    [pending, startVerification, markCodeSent],
  );
  return <PendingVerificationContext.Provider value={value}>{children}</PendingVerificationContext.Provider>;
}

export function usePendingVerification(): PendingVerificationValue {
  const value = useContext(PendingVerificationContext);
  if (!value) throw new Error("usePendingVerification must be used inside PendingVerificationProvider");
  return value;
}
