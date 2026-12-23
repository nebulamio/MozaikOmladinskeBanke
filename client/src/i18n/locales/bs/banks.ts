export const banks = {
  /** Puni naziv banke. */
  name: "Omladinska banka {{place}}",
  namePrefix: "Omladinska banka",
  field: {
    name: "Naziv",
    code: "OB ID",
    municipalityType: "Grad, opština ili općina",
    status: "Status",
    foundedYear: "Godina osnivanja",
    address: "Adresa",
    years: "Godine",
    operations: "Radnje",
  },
  status: {
    active: "Aktivna",
    inactive: "Neaktivna",
    in_preparation: "U pripremi",
  },
  municipalityType: {
    city: "Grad",
    opstina: "Opština",
    opcina: "Općina",
  },
  filter: {
    search: "Mjesto ili OB ID",
    allStatuses: "Svi statusi",
  },
  button: {
    create: "Nova banka",
    edit: "Uredi: {{name}}",
    view: "Pregled: {{name}}",
  },
  form: {
    selectType: "Izaberi",
    selectStatus: "Izaberi status",
  },
  notEntered: "nije uneseno",
  done: {
    created: "{{name}} je napravljena.",
    updated: "Podaci su sačuvani: {{name}}.",
  },
};
