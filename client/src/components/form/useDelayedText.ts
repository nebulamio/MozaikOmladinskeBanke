import { useCallback, useEffect, useRef } from "react";

const SEARCH_DELAY_MS = 300;

/** Javlja upisani tekst tek kad kucanje stane, da se ne šalje zahtjev za svako slovo. */
export function useDelayedText(onChange: (text: string) => void) {
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback(
    (text: string) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => onChange(text.trim()), SEARCH_DELAY_MS);
    },
    [onChange],
  );
}
