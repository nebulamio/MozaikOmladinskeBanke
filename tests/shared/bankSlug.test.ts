import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bankSlugFromPlace } from "@shared/banks/bankSlug";

describe("adresa banke", () => {
  it("prati pravilo starog sistema", () => {
    const expected = {
      "Mrkonjić Grad": "omladinska-banka-mrkonjic-grad",
      Đurđevik: "omladinska-banka-djurdjevik",
      "Prozor/Rama": "omladinska-banka-prozor-rama",
      "Pale(FBiH)": "omladinska-banka-pale-fbih",
      "Žepče – Šćit": "omladinska-banka-zepce-scit",
    };
    for (const [place, slug] of Object.entries(expected)) assert.equal(bankSlugFromPlace(place), slug);
  });
});
