import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAppTime } from "@shared/time/appTime";

test("trenutak se ispisuje po vremenu u Sarajevu, zimi i ljeti", () => {
  assert.equal(formatAppTime(new Date("2027-03-01T13:00:00Z")), "01.03.2027. 14:00");
  assert.equal(formatAppTime(new Date("2027-07-01T22:30:00Z")), "02.07.2027. 00:30");
});
