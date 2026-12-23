import type { common as bsCommon } from "../bs/common";

export const common: typeof bsCommon = {
  nav: {
    signIn: "Sign in",
    menu: "Menu",
  },
  field: {
    required: "required",
    selectDay: "Day",
    selectMonth: "Month",
    selectYear: "Year",
  },
  month: {
    "01": "January",
    "02": "February",
    "03": "March",
    "04": "April",
    "05": "May",
    "06": "June",
    "07": "July",
    "08": "August",
    "09": "September",
    "10": "October",
    "11": "November",
    "12": "December",
  },
  password: {
    show: "Show password",
    hide: "Hide password",
  },
  code: {
    digit: "Digit {{position}} of {{total}}",
  },
  link: {
    newTab: "opens in a new tab",
  },
  state: {
    loading: "Loading…",
  },
  dialog: {
    close: "Close",
    cancel: "Cancel",
    save: "Save",
  },
  list: {
    search: "Search",
    all: "All",
    from: "From",
    to: "To",
    dateRangeReversed: "The “From” date is after the “To” date.",
    none: "None",
    empty: "No results.",
    total: "Total: {{total}}",
    pages: "Pages",
    previous: "Previous",
    next: "Next",
    page: "Page {{page}} of {{pageCount}}",
  },
  format: {
    date: "{{day}}/{{month}}/{{year}}",
  },
  noAccess: {
    title: "No access",
    text: "You do not have permission for this screen. Contact the administration.",
  },
  home: {
    noScreens: "No screen has been assigned to you yet.",
  },
  error: {
    network: "Cannot reach the server. Check your internet connection and try again.",
    retry: "Try again",
  },
  notFound: {
    title: "Page not found",
    home: "Go to the home page",
  },
};
