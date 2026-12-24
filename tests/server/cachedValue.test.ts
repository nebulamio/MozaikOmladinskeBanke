import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createCachedValue } from "../../server/lib/cachedValue";

const MAX_AGE_MS = 60_000;

describe("createCachedValue", () => {
  it("za istovremene i ponovljene zahtjeve čita jednom", async () => {
    let reads = 0;
    const cached = createCachedValue({ label: "test", maxAgeMs: MAX_AGE_MS, fallback: 0, load: async () => ++reads });
    assert.deepEqual(await Promise.all([cached.get(), cached.get()]), [1, 1]);
    assert.equal(await cached.get(), 1);
  });

  it("poslije invalidate čita ponovo", async () => {
    let reads = 0;
    const cached = createCachedValue({ label: "test", maxAgeMs: MAX_AGE_MS, fallback: 0, load: async () => ++reads });
    await cached.get();
    cached.invalidate();
    assert.equal(await cached.get(), 2);
  });

  it("ne pamti čitanje započeto prije invalidate", async () => {
    let reads = 0;
    const cached = createCachedValue({ label: "test", maxAgeMs: MAX_AGE_MS, fallback: 0, load: async () => ++reads });
    const stale = cached.get();
    cached.invalidate();
    await stale;
    assert.equal(await cached.get(), 2);
  });

  it("kad čitanje ne uspije, vraća zadnju poznatu vrijednost", async (context) => {
    context.mock.method(console, "error", () => undefined);
    let isBroken = false;
    const cached = createCachedValue({
      label: "test",
      maxAgeMs: 0,
      fallback: "zadano",
      load: async () => {
        if (isBroken) throw new Error("baza");
        return "iz baze";
      },
    });
    assert.equal(await cached.get(), "iz baze");
    isBroken = true;
    assert.equal(await cached.get(), "iz baze");
  });
});
