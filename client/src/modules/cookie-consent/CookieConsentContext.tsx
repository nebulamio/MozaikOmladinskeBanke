import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { readConsent, storeConsent } from "./consentCookie";
import { CONSENT_CHANNEL_NAME, type ConsentChoice } from "./cookieConsent.const";
import { useTagManager } from "./useTagManager";

interface CookieConsentValue {
  /** `null` dok osoba nije birala; obavještenje je tada otvoreno i ne može se zatvoriti bez izbora. */
  consent: ConsentChoice | null;
  isSettingsOpen: boolean;
  /** Raste sa svakim klikom na „Postavke kolačića“, da fokus pređe na postavke i kad su već otvorene. */
  settingsRequest: number;
  openSettings: () => void;
  closeSettings: () => void;
  saveChoice: (choice: ConsentChoice) => void;
}

const CookieConsentContext = createContext<CookieConsentValue | null>(null);

/** Naslov javne stranice inače ne prima fokus. */
function focusableHeading(): HTMLElement | null {
  const heading = document.querySelector("h1");
  if (heading && !heading.hasAttribute("tabindex")) heading.tabIndex = -1;
  return heading;
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState(readConsent);
  const [settingsRequest, setSettingsRequest] = useState(0);
  const isSettingsOpen = settingsRequest > 0;
  useTagManager(consent);

  // Izbor važi za cijeli browser: povučen pristanak mora ugasiti alate i u ostalim otvorenim tabovima.
  const channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    const opened = new BroadcastChannel(CONSENT_CHANNEL_NAME);
    opened.onmessage = () => setConsent(readConsent());
    channel.current = opened;
    return () => opened.close();
  }, []);

  // Pamti se na klik: dugme u uglu se sakrije čim se postavke otvore, pa tada gubi fokus.
  const opener = useRef<Element | null>(null);
  const openSettings = useCallback(() => {
    opener.current = document.activeElement;
    setSettingsRequest((current) => current + 1);
  }, []);
  const closeSettings = useCallback(() => setSettingsRequest(0), []);
  const saveChoice = useCallback((choice: ConsentChoice) => {
    // Poslije prvog izbora nema dugmeta na koje bi se fokus vratio, pa ide na naslov stranice.
    opener.current ??= focusableHeading();
    storeConsent(choice);
    channel.current?.postMessage(null);
    setConsent(choice);
    setSettingsRequest(0);
  }, []);

  useEffect(() => {
    if (isSettingsOpen) return;
    if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
    opener.current = null;
  }, [isSettingsOpen, consent]);

  const value = useMemo(
    () => ({ consent, isSettingsOpen, settingsRequest, openSettings, closeSettings, saveChoice }),
    [consent, isSettingsOpen, settingsRequest, openSettings, closeSettings, saveChoice],
  );
  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}

export function useCookieConsent(): CookieConsentValue {
  const value = useContext(CookieConsentContext);
  if (!value) throw new Error("useCookieConsent must be used inside CookieConsentProvider");
  return value;
}
