import { ACTION_KEYS, type ActionKey } from "@shared/access/catalog";
import type { AccessChange, AccessHistoryItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { ACCESS_AUDIT_TYPE, type AccessAuditType } from "@shared/constants/accessAudit.const";
import type { TeamRole } from "@shared/constants/teamRole.const";
import type { UserField } from "@shared/constants/user.const";
import type { AccessHistoryQuery } from "@shared/validation/user.schema";
import { db } from "../../db/client";
import { findPackageNames } from "../access/access.repository";
import { findAccessHistoryPage } from "../access/accessAudit.repository";
import { ACCESS_AUDIT_DETAILS } from "../access/accessAuditDetails";
import { difference } from "../access/difference";
import { findBankPlaces } from "../banks/banks.repository";
import { userExists } from "./users.repository";
import { userNotFound } from "./usersErrors";

/** Jedna izmjena, još s ID-jevima paketa i banaka. */
interface Change {
  packageIds: AccessChange<number>;
  actions: AccessChange<ActionKey>;
  bankIds: AccessChange<number>;
  year: number | null;
  teamRole: TeamRole | null;
  fields: UserField[];
}

const NOTHING = { added: [], removed: [] };
const NO_CHANGE: Change = { packageIds: NOTHING, actions: NOTHING, bankIds: NOTHING, year: null, teamRole: null, fields: [] };

const inCatalog = (actions: readonly string[]) => ACTION_KEYS.filter((action) => actions.includes(action));

/** Zapis čiji se `details` ne može pročitati prikazuje se samo kao vrsta izmjene. */
function toChange(type: AccessAuditType, details: unknown): Change {
  switch (type) {
    case ACCESS_AUDIT_TYPE.USER_ACCESS_CHANGED: {
      const { data } = ACCESS_AUDIT_DETAILS[type].safeParse(details);
      if (!data) return NO_CHANGE;
      const actions = difference(data.before.actions, data.after.actions);
      return {
        ...NO_CHANGE,
        packageIds: difference(data.before.packageIds, data.after.packageIds),
        actions: { added: inCatalog(actions.added), removed: inCatalog(actions.removed) },
      };
    }
    case ACCESS_AUDIT_TYPE.USER_BANKS_CHANGED: {
      const { data } = ACCESS_AUDIT_DETAILS[type].safeParse(details);
      return data ? { ...NO_CHANGE, bankIds: difference(data.before, data.after), year: data.year } : NO_CHANGE;
    }
    case ACCESS_AUDIT_TYPE.BANK_TEAM_ADDED:
    case ACCESS_AUDIT_TYPE.BANK_TEAM_REMOVED: {
      const { data } = ACCESS_AUDIT_DETAILS[type].safeParse(details);
      if (!data) return NO_CHANGE;
      const isAdded = type === ACCESS_AUDIT_TYPE.BANK_TEAM_ADDED;
      const bankIds = isAdded ? { added: [data.bankId], removed: [] } : { added: [], removed: [data.bankId] };
      return { ...NO_CHANGE, bankIds, year: data.year, teamRole: data.teamRole };
    }
    case ACCESS_AUDIT_TYPE.USER_UPDATED:
      return { ...NO_CHANGE, fields: ACCESS_AUDIT_DETAILS[type].safeParse(details).data?.fields ?? [] };
    // Historija obrisanog računa se ne prikazuje, pa se zapis o brisanju ovdje ne tumači.
    case ACCESS_AUDIT_TYPE.USER_DELETED:
    case ACCESS_AUDIT_TYPE.USER_CREATED:
    case ACCESS_AUDIT_TYPE.USER_PASSWORD_RESET_SENT:
    case ACCESS_AUDIT_TYPE.USER_SUSPENDED:
    case ACCESS_AUDIT_TYPE.USER_ACTIVATED:
    case ACCESS_AUDIT_TYPE.PACKAGE_CREATED:
    case ACCESS_AUDIT_TYPE.PACKAGE_UPDATED:
    case ACCESS_AUDIT_TYPE.PACKAGE_DELETED:
      return NO_CHANGE;
    default:
      return type satisfies never;
  }
}

const allOf = ({ added, removed: taken }: AccessChange<number>) => [...added, ...taken];

function named({ added, removed: taken }: AccessChange<number>, names: Map<number, string>): AccessChange<string> {
  const nameOf = (id: number) => names.get(id) ?? `#${id}`;
  return { added: added.map(nameOf), removed: taken.map(nameOf) };
}

export async function listAccessHistory(userId: number, query: AccessHistoryQuery): Promise<ListResponse<AccessHistoryItem>> {
  if (!(await userExists(db, userId))) throw userNotFound();
  const { rows, total } = await findAccessHistoryPage(db, userId, query);
  const changes = rows.map(({ type, details }) => toChange(type, details));
  // Nazivi za cijelu stranicu, s po jednim upitom.
  const [packageNames, bankPlaces] = await Promise.all([
    findPackageNames(db, [...new Set(changes.flatMap(({ packageIds }) => allOf(packageIds)))]),
    findBankPlaces(db, [...new Set(changes.flatMap(({ bankIds }) => allOf(bankIds)))]),
  ]);

  const items = rows.map(({ id, type, createdAt, actor }, index) => {
    const { packageIds, bankIds, ...change } = changes[index] ?? NO_CHANGE;
    return {
      id,
      type,
      createdAt: createdAt.toISOString(),
      actor,
      ...change,
      packages: named(packageIds, packageNames),
      banks: named(bankIds, bankPlaces),
    };
  });
  return { items, total, page: query.page, pageSize: query.pageSize };
}
