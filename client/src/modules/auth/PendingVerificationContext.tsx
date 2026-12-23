import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useCurrentUser } from "./useCurrentUser";

interface Credentials {
  email: string;
  password: string;
}

interface PendingVerification extends Credentials {
  /** Kad je kod zadnji put tražen; od toga teče razmak do novog. */
  codeRequestedAt: number;
}

interface PendingVerificationValue {
  pending: PendingVerification | null;
  startVerification: (credentials: Credentials) => void;
  markCodeRequested: () => void;
}

const PendingVerificationContext = createContext<PendingVerificationValue | null>(null);

/**
 * Potvrda emaila traži i lozinku. Drži se samo u memoriji, nikad u storage-u ni u URL-u:
 * poslije osvježavanja stranice osoba se prvo prijavi.
 */
export function PendingVerificationProvider({ children }: { children: ReactNode }) {
  const { data: user } = useCurrentUser();
  const [pending, setPending] = useState<PendingVerification | null>(null);

  const startVerification = useCallback((credentials: Credentials) => {
    // Upis mora završiti prije prelaska na ekran potvrde: bez podataka bi taj ekran vratio osobu na prijavu.
    flushSync(() => setPending({ ...credentials, codeRequestedAt: Date.now() }));
  }, []);
  const markCodeRequested = useCallback(
    () => setPending((current) => current && { ...current, codeRequestedAt: Date.now() }),
    [],
  );

  // Prijavljenoj osobi lozinka više ne treba.
  useEffect(() => {
    if (user) setPending(null);
  }, [user]);

  const value = useMemo(
    () => ({ pending, startVerification, markCodeRequested }),
    [pending, startVerification, markCodeRequested],
  );
  return <PendingVerificationContext.Provider value={value}>{children}</PendingVerificationContext.Provider>;
}

export function usePendingVerification(): PendingVerificationValue {
  const value = useContext(PendingVerificationContext);
  if (!value) throw new Error("usePendingVerification must be used inside PendingVerificationProvider");
  return value;
}
