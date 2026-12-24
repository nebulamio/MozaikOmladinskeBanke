import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planTeamJoin, teamJoinError } from "@shared/access/teamRules";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { TEAM_ROLE } from "@shared/constants/teamRole.const";

const BANK = 1;
const OTHER_BANK = 2;

describe("teamJoinError", () => {
  it("pušta osobu koja te godine nije ni u jednom timu", () => {
    assert.equal(teamJoinError([], BANK, TEAM_ROLE.COORDINATOR), null);
  });

  it("odbija osobu koja je već u timu te banke", () => {
    const current = [{ bankId: BANK, teamRole: TEAM_ROLE.LEADER }];
    assert.equal(teamJoinError(current, BANK, TEAM_ROLE.LEADER), ErrorKey.BANK_TEAM.ALREADY_MEMBER);
  });

  it("odbija drugu ulogu u istoj godini", () => {
    const current = [{ bankId: BANK, teamRole: TEAM_ROLE.LEADER }];
    assert.equal(teamJoinError(current, OTHER_BANK, TEAM_ROLE.ASSISTANT), ErrorKey.BANK_TEAM.ROLE_CONFLICT);
  });

  it("u više banaka pušta samo voditelja ili voditeljicu", () => {
    for (const teamRole of [TEAM_ROLE.ASSISTANT, TEAM_ROLE.COORDINATOR, TEAM_ROLE.ADVISOR]) {
      assert.equal(teamJoinError([{ bankId: BANK, teamRole }], OTHER_BANK, teamRole), ErrorKey.BANK_TEAM.ONE_BANK_ROLE);
    }
    assert.equal(teamJoinError([{ bankId: BANK, teamRole: TEAM_ROLE.LEADER }], OTHER_BANK, TEAM_ROLE.LEADER), null);
  });
});

describe("planTeamJoin", () => {
  it("voditelju ili voditeljici dodaje nove banke, a postojeću preskače", () => {
    const person = { isActive: true, assignments: [{ bankId: BANK, teamRole: TEAM_ROLE.LEADER }] };
    assert.deepEqual(planTeamJoin(person, [BANK, OTHER_BANK]), {
      added: [{ bankId: OTHER_BANK, teamRole: TEAM_ROLE.LEADER }],
      skipped: [{ bankId: BANK, reason: ErrorKey.BANK_TEAM.ALREADY_MEMBER }],
    });
  });

  it("preskače osobu bez uloge i neaktivnu osobu", () => {
    assert.deepEqual(planTeamJoin({ isActive: true, assignments: [] }, [BANK]).skipped, [
      { bankId: BANK, reason: ErrorKey.BANK_TEAM.NO_ROLE },
    ]);
    const inactive = { isActive: false, assignments: [{ bankId: BANK, teamRole: TEAM_ROLE.LEADER }] };
    assert.deepEqual(planTeamJoin(inactive, [OTHER_BANK]).skipped, [
      { bankId: OTHER_BANK, reason: ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE },
    ]);
  });
});
