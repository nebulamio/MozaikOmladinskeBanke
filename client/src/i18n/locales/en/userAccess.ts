import type { userAccess as bs } from "../bs/userAccess";

export const userAccess: typeof bs = {
  field: {
    person: "Person",
    packages: "Packages",
    directActionCount: "Individual actions",
    operations: "Operations",
  },
  filter: {
    search: "Search by name or email",
    package: "Package",
    allPackages: "All packages",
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
    actionCount: "Actions: {{count}}",
    choose: "Choose a package",
    add: "Add",
    remove: "Remove package {{name}}",
    selected: "Packages selected: {{count}}",
  },
  saved: "Access saved: {{name}}",
};
