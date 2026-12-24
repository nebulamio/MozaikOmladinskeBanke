import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BLUE_GRANT_DEFAULT_MAX_AMOUNT, BLUE_GRANT_DEFAULT_MIN_AMOUNT } from "@shared/constants/bank.const";
import { blueGrantLimits } from "@shared/validation/bankYear.schema";

const DEFAULTS = { min: BLUE_GRANT_DEFAULT_MIN_AMOUNT, max: BLUE_GRANT_DEFAULT_MAX_AMOUNT };

describe("blueGrantLimits", () => {
  it("prazan ili nulti iznos zamjenjuje zadanim", () => {
    assert.deepEqual(blueGrantLimits({ blueMinAmount: null, blueMaxAmount: null }), DEFAULTS);
    assert.deepEqual(blueGrantLimits({ blueMinAmount: 0, blueMaxAmount: 0 }), DEFAULTS);
  });

  it("upisan iznos ostaje", () => {
    const min = BLUE_GRANT_DEFAULT_MIN_AMOUNT + 1;
    const max = BLUE_GRANT_DEFAULT_MAX_AMOUNT + 1;
    assert.deepEqual(blueGrantLimits({ blueMinAmount: min, blueMaxAmount: max }), { min, max });
    assert.deepEqual(blueGrantLimits({ blueMinAmount: min, blueMaxAmount: null }), { min, max: BLUE_GRANT_DEFAULT_MAX_AMOUNT });
  });
});
