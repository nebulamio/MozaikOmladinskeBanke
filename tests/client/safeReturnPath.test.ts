import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeReturnPath } from "../../client/src/modules/auth/safeReturnPath";

/** Vrijednost kako je ekran dobija iz adrese `?povratak=...`. */
const fromUrl = (encoded: string) => safeReturnPath(new URLSearchParams(`povratak=${encoded}`).get("povratak"));

describe("safeReturnPath", () => {
  it("prima putanju aplikacije s upitom i sidrom", () => {
    assert.equal(safeReturnPath("/kviz/prijava"), "/kviz/prijava");
    assert.equal(safeReturnPath("/pozivi/x?tab=1&b=%2F#dio"), "/pozivi/x?tab=1&b=%2F#dio");
    assert.equal(fromUrl("%2Fkviz%2Fprijava%3Fa%3D1"), "/kviz/prijava?a=1");
    assert.equal(safeReturnPath("/"), "/");
  });

  it("odbija prazno i ono što nije putanja", () => {
    for (const value of [null, "", " ", "kviz", "?a=1", "#dio", " /kviz"]) assert.equal(safeReturnPath(value), null);
  });

  it("odbija adresu drugog sajta", () => {
    for (const value of [
      "//host",
      "///host",
      "/\\host",
      "\\\\host",
      "/\\/host",
      "https://host",
      "https:host",
      "https:/host",
      "javascript:alert(1)",
      "data:text/html,x",
      "//app.invalid@host",
      "//host/%2e%2e",
    ]) {
      assert.equal(safeReturnPath(value), null, value);
    }
  });

  it("odbija putanju koja tek sređena postaje adresa drugog sajta", () => {
    for (const value of ["/.//host", "/..//host", "/a/..//host", "/\t/host", "/\n/host", "/\r\n\\host", "/./\\host"]) {
      assert.equal(safeReturnPath(value), null, JSON.stringify(value));
    }
  });

  it("odbija kodirane oblike", () => {
    for (const value of ["%2F%2Fhost", "%2F%5Chost", "%2F%09%2Fhost", "https%3A%2F%2Fhost", "%252F%252Fhost", "%2F%252Fhost", "%2F%255Chost"]) {
      assert.equal(fromUrl(value), null, value);
    }
    for (const value of ["/%2Fhost", "/%2f%2fhost", "/%5Chost", "%2F%2Fhost"]) {
      assert.equal(safeReturnPath(value), null, value);
    }
  });
});
