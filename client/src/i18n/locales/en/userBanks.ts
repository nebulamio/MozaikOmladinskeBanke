import type { userBanks as bs } from "../bs/userBanks";

export const userBanks: typeof bs = {
  field: {
    person: "Person",
    assigned: "Assigned banks {{year}}",
    team: "From a team {{year}}",
    operations: "Operations",
  },
  filter: {
    search: "Search by name or email",
    year: "Year",
    bank: "Bank",
    allBanks: "All banks",
  },
  button: {
    edit: "Edit banks: {{name}}",
  },
  dialog: {
    edit: "Banks for {{year}}: {{name}}",
  },
  picker: {
    title: "Assigned banks",
    selected: "Selected: {{count}} of {{total}}",
    selectAll: "Select all banks",
    clearAll: "Remove all banks",
    fromTeam: "From a team",
    empty: "No bank has this year yet.",
  },
  allBanks: "All banks ({{count}})",
  saved: "Banks for {{year}} saved: {{name}}",
};
