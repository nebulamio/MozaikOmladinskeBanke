import type { packages as bs } from "../bs/packages";

export const packages: typeof bs = {
  list: {
    name: "Name",
    actionCount: "Actions",
    userCount: "People",
    everyone: "Everyone",
    operations: "Options",
  },
  search: "Search by name",
  button: {
    create: "New package",
    view: "View package {{name}}",
    edit: "Edit package {{name}}",
    delete: "Delete package {{name}}",
  },
  dialog: {
    create: "New package",
    view: "Package {{name}}",
    edit: "Edit package {{name}}",
  },
  form: {
    name: "Name",
    nameLocked: "The application creates this package, so its name cannot be changed.",
    copy: "Copying",
    summary: "Screens: {{screens}} · Actions: {{actions}}",
    personSearch: "Person's name or email",
    source: "Copy actions from package",
    sourceNone: "Do not copy",
    person: "Copy a person's access",
    personChoice: "Person",
    personFound: "Found: {{total}}, listed: {{shown}}",
    notCopied: "Not copied, because only a system admin can have it: {{actions}}",
  },
  delete: {
    title: "Delete package",
    text: "Package “{{name}}” will be deleted.",
    confirm: "Delete",
  },
  done: {
    created: "Package “{{name}}” has been created.",
    updated: "Package “{{name}}” has been saved.",
    deleted: "Package “{{name}}” has been deleted.",
  },
};
