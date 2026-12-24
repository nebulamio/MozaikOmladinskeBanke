import type { Person } from "@shared/api/authContract";

export const fullName = ({ firstName, lastName }: Pick<Person, "firstName" | "lastName">) => `${firstName} ${lastName}`;
