import type { CurrentUser } from "@shared/api/authContract";

export const fullName = ({ firstName, lastName }: CurrentUser) => `${firstName} ${lastName}`;
