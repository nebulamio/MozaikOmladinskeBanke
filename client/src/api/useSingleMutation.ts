import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";

/** Radnja dugmeta: dok jedan poziv traje, novi klik ne šalje ništa. */
export function useSingleMutation(mutationFn: () => Promise<void>, onSuccess: () => unknown) {
  const isRunning = useRef(false);
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn,
    onSuccess,
    onSettled: () => {
      isRunning.current = false;
    },
  });

  function run(): void {
    if (isRunning.current) return;
    isRunning.current = true;
    mutate();
  }

  return { run, isPending, isSuccess, error };
}
