import { ACTION, type ActionKey } from "@shared/access/catalog";
import { activateUser, deleteUser, sendPasswordReset, suspendUser } from "./users.api";

/** Radnje nad tuđim računom koje traže potvrdu; vrijednost je i ključ tekstova u katalogu. */
export const ACCOUNT_ACTION = {
  RESET_PASSWORD: "resetPassword",
  SUSPEND: "suspend",
  ACTIVATE: "activate",
  DELETE: "delete",
} as const;
export type AccountAction = (typeof ACCOUNT_ACTION)[keyof typeof ACCOUNT_ACTION];

interface AccountActionRule {
  send: (userId: number) => Promise<void>;
  /** Pravo bez kojeg se dugme ne prikazuje; server ga provjerava ponovo. */
  right: ActionKey;
  isDangerous: boolean;
}

export const ACCOUNT_ACTION_RULE: Record<AccountAction, AccountActionRule> = {
  [ACCOUNT_ACTION.RESET_PASSWORD]: { send: sendPasswordReset, right: ACTION.USERS_RESET_PASSWORD, isDangerous: false },
  [ACCOUNT_ACTION.SUSPEND]: { send: suspendUser, right: ACTION.USERS_SUSPEND, isDangerous: true },
  [ACCOUNT_ACTION.ACTIVATE]: { send: activateUser, right: ACTION.USERS_SUSPEND, isDangerous: false },
  [ACCOUNT_ACTION.DELETE]: { send: deleteUser, right: ACTION.USERS_DELETE, isDangerous: true },
};
