import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ACCESS_CATALOG,
  ACTION_KEYS,
  GRANTABLE_ACTION_KEYS,
  SCREEN,
  SYSTEM_ADMIN_ACTION_KEYS,
  actionsOf,
  isTeamRoleAction,
  screenOf,
  visibleScreens,
  withViewActions,
} from "@shared/access/catalog";
import { isTeamRolePackage, SYSTEM_PACKAGE } from "@shared/constants/package.const";
import { TEAM_ROLE } from "@shared/constants/teamRole.const";

const screens = ACCESS_CATALOG.flatMap((module) => module.screens);

describe("katalog pristupa", () => {
  it("nijedna akcija se ne ponavlja", () => {
    assert.equal(new Set(ACTION_KEYS).size, ACTION_KEYS.length);
  });

  it("akcija je ili dodjeljiva ili samo za system admina", () => {
    assert.deepEqual([...GRANTABLE_ACTION_KEYS, ...SYSTEM_ADMIN_ACTION_KEYS].sort(), [...ACTION_KEYS].sort());
  });

  it("svaka akcija pripada svom ekranu", () => {
    for (const screen of screens) {
      for (const action of actionsOf([screen])) assert.equal(screenOf(action), screen.screen);
    }
  });

  it("izabrana akcija povlači pregled svog ekrana", () => {
    const screen = screens.find(({ otherActions }) => otherActions.length > 0);
    assert.ok(screen);
    const [action] = screen.otherActions;
    assert.ok(action);
    assert.ok(withViewActions([action]).includes(screen.viewAction));
    assert.deepEqual(visibleScreens(withViewActions([action])), [screen.screen]);
  });

  it("ekrani Sigurnosti se ne mogu dodijeliti", () => {
    const security = [
      SCREEN.SECURITY_LOGS,
      SCREEN.SECURITY_EVENTS,
      SCREEN.SECURITY_RESTRICTIONS,
      SCREEN.SECURITY_IP_ACCESS,
    ];
    assert.deepEqual(
      visibleScreens(GRANTABLE_ACTION_KEYS).filter((screen) => security.some((key) => key === screen)),
      [],
    );
    assert.deepEqual(
      visibleScreens(SYSTEM_ADMIN_ACTION_KEYS).filter((screen) => security.some((key) => key === screen)).sort(),
      [...security].sort(),
    );
  });
});

describe("paketi uloga u timu banke", () => {
  it("primaju samo akcije ekrana s opsegom banke", () => {
    for (const screen of screens) {
      const isAllowed = screen.isBankScoped === true && !screen.isSystemAdminOnly;
      for (const action of actionsOf([screen])) assert.equal(isTeamRoleAction(action), isAllowed);
    }
  });

  it("paket uloge je svaki paket s ključem uloge, i nijedan drugi", () => {
    for (const role of Object.values(TEAM_ROLE)) assert.equal(isTeamRolePackage(role), true);
    assert.equal(isTeamRolePackage(SYSTEM_PACKAGE.USER_ZONE), false);
    assert.equal(isTeamRolePackage(null), false);
  });
});
