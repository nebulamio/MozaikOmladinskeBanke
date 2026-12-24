import type { CreatedUser } from "@shared/api/accessContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { USERS_EMAIL_UNIQUE } from "@shared/schema/users.table";
import { USER_FIELD, type UserField } from "@shared/constants/user.const";
import type { CreateUserInput, UpdateUserInput } from "@shared/validation/user.schema";
import { removeContact } from "../../brevo/contactSync";
import { db } from "../../db/client";
import { isUniqueViolation } from "../../db/dbError";
import { runInBackground } from "../../lib/background";
import { hashPassword } from "../../security/password";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { assertNotOwnAccount } from "../access/accessRules.service";
import { deleteUserAuthCodes } from "../auth/authCode.repository";
import { deleteUserSessions } from "../auth/session.repository";
import { insertUser } from "../auth/user.repository";
import { syncVerifiedContact } from "../auth/verifiedContact";
import { lockUserData, updateAccountData, updatePersonalData } from "./users.repository";
import { personalDataMismatch, userEmailTaken, userNotFound } from "./usersErrors";

type AccountInput = Omit<UpdateUserInput, "personal">;
type PersonalInput = NonNullable<UpdateUserInput["personal"]>;

// Vezano za shemu: polje dodano u shemu, a izostavljeno ovdje, javlja tsc umjesto da se izmjena tiho izgubi.
const ACCOUNT_FIELDS = Object.values({
  firstName: USER_FIELD.FIRST_NAME,
  lastName: USER_FIELD.LAST_NAME,
  email: USER_FIELD.EMAIL,
} as const satisfies { [Field in keyof AccountInput]: Field });
const PERSONAL_FIELDS = Object.values({
  phone: USER_FIELD.PHONE,
  city: USER_FIELD.CITY,
  birthDate: USER_FIELD.BIRTH_DATE,
  gender: USER_FIELD.GENDER,
} as const satisfies { [Field in keyof PersonalInput]: Field });

/** Zauzet email javlja jedinstveni indeks, pa dvije istovremene izmjene ne mogu obje proći. */
async function orEmailTaken<Result>(write: () => Promise<Result>): Promise<Result> {
  try {
    return await write();
  } catch (error) {
    if (isUniqueViolation(error, USERS_EMAIL_UNIQUE)) throw userEmailTaken();
    throw error;
  }
}

/**
 * Račun je odmah aktivan i potvrđen, kao u starom sistemu: privremenu lozinku admin sam prenosi osobi.
 * Uslove korištenja osoba nije prihvatila, pa ti datumi ostaju prazni.
 */
export async function createUser(actorId: number, input: CreateUserInput): Promise<CreatedUser> {
  const passwordHash = await hashPassword(input.password);
  return orEmailTaken(() =>
    db.transaction(async (tx) => {
      const { id } = await insertUser(tx, {
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        passwordHash,
        emailVerifiedAt: new Date(),
        createdBy: actorId,
        updatedBy: actorId,
      });
      await insertAccessAudit(tx, { type: ACCESS_AUDIT_TYPE.USER_CREATED, actorId, userId: id, details: {} });
      return { id };
    }),
  );
}

function changedFields<Field extends UserField>(
  fields: readonly Field[],
  before: Record<Field, unknown>,
  after: Record<Field, unknown>,
): Field[] {
  return fields.filter((field) => before[field] !== after[field]);
}

/**
 * Bez stvarne izmjene ništa se ne upisuje; u historiji ostaje koja su polja promijenjena, bez vrijednosti.
 * Vlastiti račun se ovdje ne mijenja: s otvorene prijave bi se promjenom emaila mogao preuzeti račun system admina.
 */
export async function updateUser(actorId: number, userId: number, input: UpdateUserInput): Promise<void> {
  assertNotOwnAccount(actorId, userId);
  const change = await orEmailTaken(() =>
    db.transaction(async (tx) => {
      const current = await lockUserData(tx, userId);
      if (!current) throw userNotFound();
      const { personal } = input;
      if ((personal === null) !== (current.personal === null)) throw personalDataMismatch();

      const accountFields = changedFields(ACCOUNT_FIELDS, current, input);
      const personalFields = personal && current.personal ? changedFields(PERSONAL_FIELDS, current.personal, personal) : [];
      const fields: UserField[] = [...accountFields, ...personalFields];
      if (fields.length === 0) return undefined;

      if (accountFields.length > 0) {
        const { firstName, lastName, email } = input;
        await updateAccountData(tx, userId, { firstName, lastName, email, updatedBy: actorId });
      }
      if (personal && personalFields.length > 0) {
        await updatePersonalData(tx, userId, { ...personal, updatedBy: actorId });
      }
      const isEmailChanged = accountFields.includes(USER_FIELD.EMAIL);
      if (isEmailChanged) {
        // Kod poslan na staru adresu ne smije više važiti, a ni prijava onoga ko je račun držao pod starom.
        await deleteUserAuthCodes(tx, userId);
        await deleteUserSessions(tx, userId);
      }
      await insertAccessAudit(tx, { type: ACCESS_AUDIT_TYPE.USER_UPDATED, actorId, userId, details: { fields } });
      return { isContact: current.emailVerifiedAt !== null, previousEmail: isEmailChanged ? current.email : undefined };
    }),
  );
  // Brevo dobija samo potvrđene račune; stara adresa ne smije ostati kao kontakt.
  if (!change?.isContact) return;
  const { previousEmail } = change;
  if (previousEmail !== undefined) runInBackground("Brevo contact removal", () => removeContact(previousEmail));
  syncVerifiedContact(userId);
}
