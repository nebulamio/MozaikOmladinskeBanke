import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addressCount,
  coversIp,
  displayRange,
  isInternalIp,
  isWideRange,
  normalizeIp,
  parseIpRange,
} from "@shared/security/ipRange";

const cidrOf = (text: string) => parseIpRange(text)?.cidr ?? null;

describe("ipRange", () => {
  it("opseg svodi na početnu adresu mreže", () => {
    assert.equal(cidrOf(" 1.2.3.4 "), "1.2.3.4/32");
    assert.equal(cidrOf("1.2.3.4/24"), "1.2.3.0/24");
    assert.equal(cidrOf("2001:DB8:0:0:1::5"), "2001:db8::/64");
    assert.equal(cidrOf("::ffff:1.2.3.4"), "1.2.3.4/32");
  });

  it("odbija neispravan unos", () => {
    const invalid = ["", "abc", "1.2.3", "1.2.3.256", "1.2.3.4/33", "1.2.3.4/", "1.2.3.4/8/8", "1::2::3", "::/129"];
    for (const text of [...invalid, "::ffff:1.2.3.4/24"]) assert.equal(parseIpRange(text), null, text);
  });

  it("ista adresa uvijek ima isti zapis", () => {
    assert.equal(normalizeIp("2001:0db8:0000:0000:0000:0000:0000:0001"), "2001:db8::1");
    assert.equal(normalizeIp("::"), "::");
    assert.equal(normalizeIp("1:0:0:2:0:0:0:3"), "1:0:0:2::3");
    assert.equal(normalizeIp("::ffff:8.8.8.8"), "8.8.8.8");
    assert.equal(normalizeIp("fe80::1%en0"), "fe80::1");
    assert.equal(normalizeIp("nije adresa"), null);
  });

  it("prepoznaje da li opseg obuhvata adresu", () => {
    assert.equal(coversIp("10.1.0.0/16", "10.1.200.3"), true);
    assert.equal(coversIp("10.1.0.0/16", "10.2.0.1"), false);
    assert.equal(coversIp("0.0.0.0/0", "2001:db8::1"), false);
    assert.equal(coversIp("2001:db8::1", "2001:db8::ffff"), true);
    assert.equal(coversIp("1.2.3.4", null), false);
    assert.equal(coversIp("nije opseg", "1.2.3.4"), false);
  });

  it("broji adrese i upozorava na širok opseg", () => {
    const range = (text: string) => parseIpRange(text) ?? assert.fail(text);
    assert.equal(addressCount(range("1.2.3.4")), 1);
    assert.equal(addressCount(range("1.2.0.0/16")), 65_536);
    assert.equal(addressCount(range("2001:db8::/64")), null);
    assert.equal(isWideRange(range("1.2.0.0/16")), false);
    assert.equal(isWideRange(range("1.0.0.0/15")), true);
    assert.equal(isWideRange(range("2001:db8::/32")), true);
  });

  it("jednu IPv4 adresu prikazuje bez prefiksa", () => {
    assert.equal(displayRange("1.2.3.4/32"), "1.2.3.4");
    assert.equal(displayRange("1.2.3.0/24"), "1.2.3.0/24");
  });

  it("razlikuje interne i javne adrese", () => {
    for (const ip of ["127.0.0.1", "10.0.0.1", "172.31.0.1", "192.168.1.1", "::1", "fd00::1"]) {
      assert.equal(isInternalIp(ip), true, ip);
    }
    for (const ip of ["8.8.8.8", "172.32.0.1", "2001:db8::1"]) assert.equal(isInternalIp(ip), false, ip);
  });
});
