/** Izmjene pristupa i stanja računa koje se trajno pamte. */
export const ACCESS_AUDIT_TYPE = {
  PACKAGE_CREATED: "package_created",
  PACKAGE_UPDATED: "package_updated",
  PACKAGE_DELETED: "package_deleted",
  USER_ACCESS_CHANGED: "user_access_changed",
  USER_SUSPENDED: "user_suspended",
  USER_ACTIVATED: "user_activated",
} as const;
export type AccessAuditType = (typeof ACCESS_AUDIT_TYPE)[keyof typeof ACCESS_AUDIT_TYPE];
