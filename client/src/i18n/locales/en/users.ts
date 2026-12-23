import { ACCOUNT_STATE, GENDER } from "@shared/constants/user.const";
import type { users as bs } from "../bs/users";

export const users: typeof bs = {
  field: {
    person: "Person",
    id: "ID",
    state: "Account state",
    packages: "Packages",
    createdAt: "Registration date",
    actions: "Actions",
    email: "Email",
    lastLoginAt: "Last sign-in",
    phone: "Phone number",
    city: "City",
    birthDate: "Date of birth",
    gender: "Gender",
  },
  filter: {
    search: "Search by name or email",
    allStates: "All states",
    package: "Package",
    allPackages: "All packages",
  },
  state: {
    [ACCOUNT_STATE.ACTIVE]: "Active",
    [ACCOUNT_STATE.SUSPENDED]: "Suspended",
    [ACCOUNT_STATE.UNVERIFIED]: "Email not verified",
  },
  gender: {
    [GENDER.FEMALE]: "Female",
    [GENDER.MALE]: "Male",
    [GENDER.OTHER]: "Other",
  },
  neverSignedIn: "Not signed in yet",
  view: "View: {{name}}",
  suspend: {
    action: "Suspend account",
    title: "Account suspension",
    text: "{{name}}: the person is signed out of all devices immediately and cannot sign in until the account is activated.",
    done: "The account is suspended.",
  },
  activate: {
    action: "Activate account",
    title: "Account activation",
    text: "{{name}}: the person can sign in again, with the same packages and rights as before the suspension.",
    done: "The account is activated.",
  },
};
