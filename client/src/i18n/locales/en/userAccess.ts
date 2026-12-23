import type { userAccess as bs } from "../bs/userAccess";

export const userAccess: typeof bs = {
  field: {
    person: "Person",
    packages: "Packages",
    directActionCount: "Individual actions",
    operations: "Operations",
  },
  filter: {
    package: "Package",
  },
  button: {
    view: "View access: {{name}}",
    edit: "Edit access: {{name}}",
  },
  dialog: {
    view: "Access: {{name}}",
    edit: "Edit access: {{name}}",
  },
  package: {
    everyone: "Everyone has it",
    notHeld: "Contains permissions you do not have",
  },
  saved: "Access saved: {{name}}",
};
