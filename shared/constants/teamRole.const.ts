/** Jedine uloge u sistemu pored system admina; osoba ih ima u timu banke. */
export const TEAM_ROLE = {
  ASSISTANT: "assistant",
  COORDINATOR: "coordinator",
  LEADER: "leader",
  ADVISOR: "advisor",
} as const;
export type TeamRole = (typeof TEAM_ROLE)[keyof typeof TEAM_ROLE];

/** Uloge s kojima osoba u jednoj godini smije biti samo u jednoj banci; voditelj ili voditeljica ih može imati više. */
export const ONE_BANK_TEAM_ROLES = [TEAM_ROLE.ASSISTANT, TEAM_ROLE.COORDINATOR, TEAM_ROLE.ADVISOR] as const;

export const isOneBankRole = (role: TeamRole): boolean => (ONE_BANK_TEAM_ROLES as readonly TeamRole[]).includes(role);

/** Granice jedne grupne izmjene, iste kao u starom sistemu. */
export const BULK_TEAM_PEOPLE_MAX = 500;
export const BULK_TEAM_BANKS_MAX = 100;
