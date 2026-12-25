import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { excerpt } from "@shared/text/excerpt";

describe("excerpt", () => {
  it("prelome i višestruke razmake svodi na jedan razmak", () => {
    assert.equal(excerpt(" Prvi pasus.\n\nDrugi  pasus. ", 160), "Prvi pasus. Drugi pasus.");
  });
  it("duži tekst siječe na kraju riječi i ne prelazi granicu", () => {
    assert.equal(excerpt("Tvoja ideja za zajednicu", 16), "Tvoja ideja za…");
    assert.equal(excerpt("Tvoja ideja za zajednicu", 15), "Tvoja ideja za…");
  });
  it("jednu predugu riječ siječe na granici", () => {
    assert.equal(excerpt("abcdefghij", 5), "abcd…");
  });
});
