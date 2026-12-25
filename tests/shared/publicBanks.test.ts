import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sourcePercents } from "@shared/banks/sourcePercents";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { BANK_STATUS, MUNICIPALITY_TYPE } from "@shared/constants/bank.const";
import { bankSchema, publicBankListQuerySchema } from "@shared/validation/bank.schema";

describe("udio izvora u planu", () => {
  it("uvijek daje 100, a bez plana 0", () => {
    assert.deepEqual(sourcePercents(5000, 5000), { oog: 50, fm: 50 });
    assert.deepEqual(sourcePercents(1, 199), { oog: 1, fm: 99 });
    assert.deepEqual(sourcePercents(null, 300), { oog: 0, fm: 100 });
    assert.deepEqual(sourcePercents(null, null), { oog: 0, fm: 0 });
  });
});

describe("javna lista banaka", () => {
  it("bez izbora traži aktivne", () => {
    assert.equal(publicBankListQuerySchema.parse({}).status, BANK_STATUS.ACTIVE);
  });
  it("banke u pripremi se ne mogu tražiti", () => {
    assert.equal(publicBankListQuerySchema.safeParse({ status: BANK_STATUS.IN_PREPARATION }).success, false);
  });
});

describe("adresa u formi banke", () => {
  const bank = {
    place: "Čapljina",
    slug: "omladinska-banka-capljina",
    municipalityType: MUNICIPALITY_TYPE.CITY,
    status: BANK_STATUS.ACTIVE,
    code: "",
    foundedYear: "",
    address: "",
  };
  const slugError = (slug: string) => bankSchema.safeParse({ ...bank, slug }).error?.issues[0]?.message;

  it("prima ispravnu, a praznu i neispravnu odbija", () => {
    assert.equal(slugError(bank.slug), undefined);
    assert.equal(slugError(" "), ErrorKey.VALIDATION.SLUG_REQUIRED);
    assert.equal(slugError("Čapljina 1"), ErrorKey.VALIDATION.SLUG_INVALID);
  });
});
