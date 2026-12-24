import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertDatabaseConfirmed, isLocalDatabase } from "../../server/config/database-target";

const LOCAL = "postgres://mob@localhost:5432/mozaik_mob";
const SHARED = "postgresql://mob@db.example.com/mob-test?sslmode=require";

describe("zaštita zajedničke baze", () => {
  it("lokalna baza ne traži potvrdu", () => {
    assert.doesNotThrow(() => assertDatabaseConfirmed(LOCAL, undefined));
  });

  it("parametar host u adresi ne prolazi kao lokalna baza", () => {
    assert.equal(isLocalDatabase(`${LOCAL}?host=db.example.com`), false);
  });

  it("zajednička baza traži svoj tačan naziv", () => {
    assert.throws(() => assertDatabaseConfirmed(SHARED, ""), /shared database/);
    assert.throws(() => assertDatabaseConfirmed(SHARED, "mob"), /shared database/);
    assert.doesNotThrow(() => assertDatabaseConfirmed(SHARED, "mob-test"));
  });

  it("adresa bez naziva baze se ne može potvrditi", () => {
    assert.throws(() => assertDatabaseConfirmed("postgresql://mob@db.example.com/", ""), /shared database/);
  });
});
