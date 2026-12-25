import assert from "node:assert/strict";
import { it } from "node:test";
import { hasFullLocalNumber, normalizePhone } from "@shared/validation/phone";

it("broj iz BiH ima 8 ili 9 cifara iza +387", () => {
  for (const phone of ["061 234 567", "+387 60 123 4567", "033/123-456", "+387 (0)61 234 567", "00387 061 234 567"]) assert.equal(hasFullLocalNumber(normalizePhone(phone)), true, phone);
  for (const phone of ["061 234", "+387 6123 456", "+387 61 234 56789", "+387 000 000 000"]) assert.equal(hasFullLocalNumber(normalizePhone(phone)), false, phone);
});

it("stranom broju se broj cifara iza +387 ne provjerava", () => {
  assert.equal(hasFullLocalNumber(normalizePhone("0043 660 1234567")), true);
});
