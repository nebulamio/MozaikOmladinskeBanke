import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slugFromTitle } from "@shared/text/slug";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import { CALL_STATUS } from "@shared/constants/call.const";
import { SLUG_PATTERN } from "@shared/constants/slug.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { fromAppTime, toAppTime } from "@shared/time/appTime";
import { callSchema } from "@shared/validation/call.schema";

const KEY = ErrorKey.VALIDATION;

const orange = {
  title: "Poziv za narandžaste grantove",
  slug: "poziv-za-narandzaste-grantove",
  description: "Opis",
  grantType: GRANT_TYPE.ORANGE,
  year: "2027",
  status: CALL_STATUS.SCHEDULED,
  isStatusAutomatic: true,
  image: null,
  applicationStartAt: "2027-03-01T14:00",
  applicationEndAt: "2027-03-30T14:00",
  crowdfundingStartAt: "",
  crowdfundingEndAt: "",
  isBankCrowdfundingAllowed: false,
  activityStartDate: "",
  activityEndDate: "",
  reportDeadlineDays: "15",
  minTeamMembers: "3",
  maxTeamMembers: "5",
  minAge: "17",
  maxAge: "35",
  supportUrl: "",
  bankIds: [1, 2, 2],
};

function issuesOf(input: unknown): Record<string, string> {
  const parsed = callSchema.safeParse(input);
  if (parsed.success) return {};
  return Object.fromEntries(parsed.error.issues.map(({ path, message }) => [path.join("."), message]));
}

describe("vrijeme u zoni aplikacije", () => {
  it("zimi je Sarajevo sat ispred UTC-a, ljeti dva", () => {
    assert.equal(fromAppTime("2027-01-15T14:00")?.toISOString(), "2027-01-15T13:00:00.000Z");
    assert.equal(fromAppTime("2027-07-15T14:00")?.toISOString(), "2027-07-15T12:00:00.000Z");
  });

  it("vrijeme se vraća isto kako je upisano", () => {
    for (const time of ["2027-03-28T01:59", "2027-03-28T03:00", "2027-10-31T03:30", "2026-12-31T23:59"]) {
      const instant = fromAppTime(time);
      assert.ok(instant);
      assert.equal(toAppTime(instant), time);
    }
  });

  it("odbija vrijeme koje ne postoji", () => {
    assert.equal(fromAppTime("2027-02-31T10:00"), null);
    // Sat koji se preskače pri prelasku na ljetno računanje.
    assert.equal(fromAppTime("2027-03-28T02:30"), null);
    assert.equal(fromAppTime("2027-03-01 14:00"), null);
  });
});

describe("adresa poziva iz naslova", () => {
  it("skida kvačice, znakove i višak razmaka", () => {
    assert.equal(slugFromTitle("  Poziv za Čapljinu – 2027!  "), "poziv-za-capljinu-2027");
    assert.equal(slugFromTitle("Želiš do 3.000 KM? Šta čekaš, đače"), "zelis-do-3000-km-sta-cekas-dace");
  });

  it("rezultat je uvijek ispravna adresa ili prazan", () => {
    for (const title of ["Poziv 2027", "--a--b--", "š", "A  -  B"]) assert.match(slugFromTitle(title), SLUG_PATTERN);
    assert.equal(slugFromTitle("!!!"), "");
  });
});

describe("pravila forme poziva", () => {
  it("prima narandžasti poziv i čita brojeve iz teksta", () => {
    const call = callSchema.parse(orange);
    assert.equal(call.year, 2027);
    assert.equal(call.minTeamMembers, 3);
    assert.equal(call.crowdfundingStartAt, null);
    assert.deepEqual(call.bankIds, [1, 2]);
  });

  it("naslov, opis i bar jedna banka su obavezni", () => {
    const issues = issuesOf({ ...orange, title: " ", description: "", bankIds: [] });
    assert.equal(issues.title, KEY.CALL_TITLE_REQUIRED);
    assert.equal(issues.description, KEY.CALL_DESCRIPTION_REQUIRED);
    assert.equal(issues.bankIds, KEY.CALL_BANKS_REQUIRED);
  });

  it("najmanje ne može biti veće od najvećeg", () => {
    const issues = issuesOf({ ...orange, minTeamMembers: "6", minAge: "40" });
    assert.equal(issues.minTeamMembers, KEY.CALL_TEAM_LIMITS_INVALID);
    assert.equal(issues.minAge, KEY.CALL_AGE_LIMITS_INVALID);
  });

  it("narandžasti mora imati tim i najviše godina", () => {
    const issues = issuesOf({ ...orange, minTeamMembers: "", maxAge: "" });
    assert.equal(issues.minTeamMembers, KEY.CALL_TEAM_MEMBERS_INVALID);
    assert.equal(issues.maxAge, KEY.CALL_AGE_INVALID);
  });

  it("kraj ne može biti prije početka", () => {
    const issues = issuesOf({ ...orange, applicationEndAt: "2027-02-01T10:00", activityStartDate: "2027-06-01", activityEndDate: "2027-05-01" });
    assert.equal(issues.applicationEndAt, KEY.PERIOD_INVALID);
    assert.equal(issues.activityEndDate, KEY.PERIOD_INVALID);
  });

  it("plavi poziv ne provjerava i ne čuva polja koja nema", () => {
    const call = callSchema.parse({
      ...orange,
      grantType: GRANT_TYPE.BLUE,
      minTeamMembers: "0",
      maxTeamMembers: "abc",
      maxAge: "",
      crowdfundingStartAt: "2027-05-02T10:00",
      crowdfundingEndAt: "2027-05-01T10:00",
      isBankCrowdfundingAllowed: true,
    });
    assert.equal(call.minTeamMembers, null);
    assert.equal(call.maxTeamMembers, null);
    assert.equal(call.maxAge, null);
    assert.equal(call.crowdfundingStartAt, null);
    assert.equal(call.isBankCrowdfundingAllowed, false);
  });

  it("link za podršku mora biti puna web adresa", () => {
    assert.equal(issuesOf({ ...orange, supportUrl: "kampus.ob.mozaik.ba" }).supportUrl, KEY.CALL_SUPPORT_URL_INVALID);
    assert.equal(callSchema.parse({ ...orange, supportUrl: " https://kampus.ob.mozaik.ba/poziv " }).supportUrl, "https://kampus.ob.mozaik.ba/poziv");
  });

  it("adresa prima samo mala slova, brojeve i crtice", () => {
    for (const slug of ["Poziv", "poziv--2027", "-poziv", "poziv 2027", "poživ", ""]) {
      assert.equal(issuesOf({ ...orange, slug }).slug, KEY.SLUG_INVALID, slug);
    }
  });
});
