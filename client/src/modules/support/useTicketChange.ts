import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SupportTicketPriority } from "@shared/constants/support.const";
import { queryKeys } from "../../api/queryKeys";

interface Change {
  send: () => Promise<void>;
  /** Poruka koja se prikaže kad izmjena uspije. */
  doneMessage: string;
  /** Šta izbor pokazuje dok slanje traje, umjesto stare vrijednosti s tiketa. */
  chosen?: { priority?: SupportTicketPriority; assigneeId?: number | null };
  /** Poslije uspjeha, kad je tiket već ponovo pročitan. */
  after?: () => void;
}

/** Izmjena tiketa jednim klikom: dok jedna traje, druga se ne šalje; poslije nje se lista, brojevi i tiket čitaju ponovo. */
export function useTicketChange() {
  const queryClient = useQueryClient();
  const isRunning = useRef(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const { mutate, isPending, error, variables } = useMutation({
    mutationFn: ({ send }: Change) => send(),
    // I poslije greške: čest razlog je da su tiket ili spisak osoba u međuvremenu promijenjeni.
    onSettled: async (_result, failure, change) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.support.tickets }),
        queryClient.invalidateQueries({ queryKey: queryKeys.support.assignees }),
      ]);
      isRunning.current = false;
      if (failure) return;
      setDoneMessage(change.doneMessage);
      change.after?.();
    },
  });

  function run(change: Change): void {
    if (isRunning.current) return;
    isRunning.current = true;
    setDoneMessage(null);
    mutate(change);
  }

  return { run, isPending, error, doneMessage, chosen: isPending ? variables?.chosen : undefined };
}
export type TicketChange = ReturnType<typeof useTicketChange>;
