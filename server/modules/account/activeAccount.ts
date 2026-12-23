import { USER_STATUS } from "@shared/constants/user.const";
import type { Transaction } from "../../db/client";
import { notAuthenticated } from "../auth/authErrors";
import { lockAccount, type Account } from "../auth/user.repository";

/** Račun je mogao biti suspendovan ili obrisan između provjere sesije i zaključavanja. */
export async function lockActiveAccount(tx: Transaction, userId: number): Promise<Account> {
  const account = await lockAccount(tx, userId);
  if (!account || account.status !== USER_STATUS.ACTIVE) throw notAuthenticated();
  return account;
}
