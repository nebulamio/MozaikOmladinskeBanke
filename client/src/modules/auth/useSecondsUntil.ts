import { useEffect, useState } from "react";
import { MS_PER_SECOND } from "@shared/constants/time.const";

function secondsUntil(timestamp: number): number {
  return Math.max(0, Math.ceil((timestamp - Date.now()) / MS_PER_SECOND));
}

/** Preostale sekunde do trenutka `timestamp` (ms); računa se iz sata, pa je tačno i kad je kartica bila u pozadini. */
export function useSecondsUntil(timestamp: number): number {
  const [seconds, setSeconds] = useState(() => secondsUntil(timestamp));

  useEffect(() => {
    setSeconds(secondsUntil(timestamp));
    const timer = setInterval(() => {
      const left = secondsUntil(timestamp);
      setSeconds(left);
      if (left === 0) clearInterval(timer);
    }, MS_PER_SECOND);
    return () => clearInterval(timer);
  }, [timestamp]);

  return seconds;
}
