import type { CurrentUser } from "@shared/api/authContract";

export const fullName = ({ firstName, lastName }: Pick<CurrentUser, "firstName" | "lastName">) => `${firstName} ${lastName}`;
