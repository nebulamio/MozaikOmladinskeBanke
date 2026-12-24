import { describeError } from "../errors/describeError";

interface CachedValueOptions<T> {
  /** Naziv za log. */
  label: string;
  maxAgeMs: number;
  load: () => Promise<T>;
  /** Vrijednost kad čitanje ne uspije, a ranije nije bilo nijedno. */
  fallback: T;
}

export interface CachedValue<T> {
  get: () => Promise<T>;
  /** Sljedeće čitanje ide u bazu. */
  invalidate: () => void;
}

/**
 * Vrijednost iz baze koju treba svaki zahtjev: čita se najviše jednom u `maxAgeMs`, i to jednim upitom za sve koji čekaju.
 * Kad čitanje ne uspije, ostaje zadnja poznata vrijednost, a novi pokušaj je tek poslije `maxAgeMs`, da baza u kvaru ne
 * dobije upit po zahtjevu.
 */
export function createCachedValue<T>({ label, maxAgeMs, load, fallback }: CachedValueOptions<T>): CachedValue<T> {
  let value = fallback;
  let freshUntil = 0;
  let loading: Promise<T> | null = null;

  async function read(): Promise<T> {
    try {
      return await load();
    } catch (error) {
      console.error(`Cached value not loaded (${label}):`, describeError(error));
      return value;
    }
  }

  function start(): Promise<T> {
    const current = read().then((loaded) => {
      // Čitanje započeto prije `invalidate` možda ne vidi izmjenu, pa se ne pamti.
      if (loading === current) {
        value = loaded;
        freshUntil = Date.now() + maxAgeMs;
        loading = null;
      }
      return loaded;
    });
    return current;
  }

  return {
    get: async () => (Date.now() < freshUntil ? value : (loading ??= start())),
    invalidate: () => {
      freshUntil = 0;
      loading = null;
    },
  };
}
