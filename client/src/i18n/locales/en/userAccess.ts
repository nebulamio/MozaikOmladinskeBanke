import type { userAccess as bs } from "../bs/userAccess";

export const userAccess: typeof bs = {
  field: {
    person: "Person",
    packages: "Packages",
    operations: "Operations",
  },
  filter: {
    search: "Search by name or email",
    package: "Package",
    allPackages: "All packages",
  },
  button: {
    edit: "Edit access: {{name}}",
  },
  dialog: {
    edit: "Edit access: {{name}}",
  },
  package: {
    everyone: "Everyone has it",
    teamRole: "Through a bank team role",
    actionCount: "Actions: {{count}}",
    choose: "Choose a package",
    add: "Add",
    remove: "Remove package {{name}}",
    selected: "Packages selected: {{count}}",
  },
  saved: "Access saved: {{name}}",
};
