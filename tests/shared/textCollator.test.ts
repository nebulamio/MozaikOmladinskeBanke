import assert from "node:assert/strict";
import { it } from "node:test";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { textCollator } from "@shared/i18n/textCollator";

it("poredak prati bosansku abecedu", () => {
  const places = ["Čajniče", "Ljubinje", "Cazin", "Lopare", "Đurđevik", "Doboj"];
  assert.deepEqual(places.sort(textCollator(DEFAULT_LOCALE).compare), ["Cazin", "Čajniče", "Doboj", "Đurđevik", "Lopare", "Ljubinje"]);
});
