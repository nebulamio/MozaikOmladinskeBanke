import { useEffect, useState } from "react";
import { MS_PER_SECOND } from "@shared/constants/time.const";

/** Cijele sekunde do trenutka `target`; nula kad prođe. Računa se iz sata, pa uspavana kartica browsera ne kasni. */
export function useSecondsLeft(target: number): number {
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((target - now) / MS_PER_SECOND));
  const isDue = seconds === 0;

  useEffect(() => {
    if (isDue) return;
    const timer = setInterval(() => setNow(Date.now()), MS_PER_SECOND);
    return () => clearInterval(timer);
  }, [isDue]);

  return seconds;
}
