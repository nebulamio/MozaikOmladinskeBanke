import { describeError } from "../errors/describeError";

const running = new Set<Promise<void>>();

/**
 * Posao koji odgovor ne čeka (npr. slanje emaila): greška se loguje, a trajanje
 * i ishod ne otkrivaju pozivaocu da li račun postoji.
 */
export function runInBackground(label: string, task: () => Promise<unknown>): void {
  const promise = task()
    .then(
      () => undefined,
      (error: unknown) => console.error(`Background task failed (${label}):`, describeError(error)),
    )
    .finally(() => running.delete(promise));
  running.add(promise);
}

/** Pri gašenju servera započeti poslovi se završe prije zatvaranja baze. */
export async function waitForBackgroundTasks(): Promise<void> {
  while (running.size > 0) await Promise.all(running);
}
