import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface MosaicMotionValue {
  isPaused: boolean;
  togglePause: () => void;
}

const MosaicMotionContext = createContext<MosaicMotionValue | null>(null);

/** Zaustavljene kockice miruju na svim ekranima, do ponovnog učitavanja stranice. */
export function MosaicMotionProvider({ children }: { children: ReactNode }) {
  const [isPaused, setIsPaused] = useState(false);
  const togglePause = useCallback(() => setIsPaused((current) => !current), []);
  const value = useMemo(() => ({ isPaused, togglePause }), [isPaused, togglePause]);
  return <MosaicMotionContext.Provider value={value}>{children}</MosaicMotionContext.Provider>;
}

export function useMosaicPause(): MosaicMotionValue {
  const value = useContext(MosaicMotionContext);
  if (!value) throw new Error("useMosaicPause must be used inside MosaicMotionProvider");
  return value;
}
