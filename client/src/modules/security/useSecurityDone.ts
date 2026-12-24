import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";

/** Lista unutar ekrana Sigurnosti. */
export interface SecurityListProps {
  /** Radnja je uspjela; poruka stoji iznad ekrana. */
  onDone: (message: string) => void;
  /** Počinje nova radnja, pa stara poruka nestaje. */
  onStart: () => void;
}

/** Poruka o uspjehu iznad ekrana; uz nju se osvježavaju sve liste i brojevi Sigurnosti. */
export function useSecurityDone() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);

  async function finish(text: string): Promise<void> {
    setMessage(text);
    await queryClient.invalidateQueries({ queryKey: queryKeys.security.all });
    // Radnja često ukloni red s dugmetom na kojem je bio fokus; tada ga preuzima naslov, da se ne izgubi.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) document.querySelector("h1")?.focus({ preventScroll: true });
    });
  }

  return { message, finish, clear: () => setMessage(null) };
}
