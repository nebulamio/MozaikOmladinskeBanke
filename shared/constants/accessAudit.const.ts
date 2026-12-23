/** Izmjene pristupa i stanja računa koje se trajno pamte. */
export const ACCESS_AUDIT_TYPE = {
  PACKAGE_CREATED: "package_created",
  PACKAGE_UPDATED: "package_updated",
  PACKAGE_DELETED: "package_deleted",
  USER_ACCESS_CHANGED: "user_access_changed",
  USER_BANKS_CHANGED: "user_banks_changed",
  BANK_TEAM_ADDED: "bank_team_added",
  BANK_TEAM_REMOVED: "bank_team_removed",
  USER_CREATED: "user_created",
  /** Izmjena imena, emaila ili ličnih podataka; pamti se samo koja su polja promijenjena. */
  USER_UPDATED: "user_updated",
  USER_PASSWORD_RESET_SENT: "user_password_reset_sent",
  /** Račun je obrisan i anonimiziran; pamti se pristup koji je osoba do tada imala. */
  USER_DELETED: "user_deleted",
  USER_SUSPENDED: "user_suspended",
  USER_ACTIVATED: "user_activated",
} as const;
export type AccessAuditType = (typeof ACCESS_AUDIT_TYPE)[keyof typeof ACCESS_AUDIT_TYPE];
