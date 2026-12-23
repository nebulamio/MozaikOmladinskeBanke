import type { banks as bs } from "../bs/banks";

export const banks: typeof bs = {
  name: "Youth Bank {{place}}",
  namePrefix: "Youth Bank",
  field: {
    name: "Name",
    code: "OB ID",
    municipalityType: "City or municipality",
    status: "Status",
    foundedYear: "Year founded",
    address: "Address",
    years: "Years",
    operations: "Options",
  },
  status: {
    active: "Active",
    inactive: "Inactive",
    in_preparation: "In preparation",
  },
  municipalityType: {
    city: "City (Grad)",
    opstina: "Municipality (Opština)",
    opcina: "Municipality (Općina)",
  },
  filter: {
    search: "Place or OB ID",
    allStatuses: "All statuses",
  },
  button: {
    create: "New bank",
    edit: "Edit: {{name}}",
    view: "View: {{name}}",
  },
  form: {
    selectType: "Select",
    selectStatus: "Select a status",
  },
  notEntered: "not entered",
  done: {
    created: "{{name}} has been created.",
    updated: "Changes saved: {{name}}.",
  },
};
