import type { PersonalData } from "../validation/account.schema";
import type { CurrentUser } from "./authContract";

export type { PersonalData };

/** Vlastiti profil prijavljene osobe. */
export interface OwnProfile extends Pick<CurrentUser, "email" | "firstName" | "lastName"> {
  /** `null`: račun bez ličnih podataka (system admin iz seeda). */
  personal: PersonalData | null;
}
