import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const AnnounceContext = createContext<(message: string) => void>(() => undefined);

/**
 * Oblast za čitač ekrana, prisutna od starta aplikacije i od otvaranja svakog prozora. Poruka koja se pojavi zajedno s ekranom
 * inače ostaje neprimijećena, jer čitač javlja samo izmjenu oblasti koja je već postojala.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  return (
    <AnnounceContext.Provider value={setMessage}>
      {children}
      <div role="status" className="sr-only">
        {message}
      </div>
    </AnnounceContext.Provider>
  );
}

/** Najavljuje poruku dok je ekran otvoren. */
export function useAnnounce(message: string): void {
  const announce = useContext(AnnounceContext);
  useEffect(() => {
    announce(message);
    return () => announce("");
  }, [announce, message]);
}
