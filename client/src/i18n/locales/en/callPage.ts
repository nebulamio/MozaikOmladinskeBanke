import type { callPage as bs } from "../bs/callPage";

export const callPage: typeof bs = {
  status: {
    scheduled: "Scheduled",
    open: "Active call",
    closed: "Closed",
  },
  grantType: {
    orange: "Orange grant",
    blue: "Blue grant",
  },
  apply: "Apply NOW",
  deadline: {
    scheduled: "Applications open: {{date}}",
    open: "The call ends: {{date}}",
    closed: "The call closed: {{date}}",
  },
  stat: {
    budget: { orange: "KM budget", blue: "KM" },
    banks_one: "bank",
    // Engleski nema ovaj oblik; ključ postoji jer ga ima bosanski.
    banks_few: "banks",
    banks_other: "banks",
    years: "years",
    ageRange: "{{min}}-{{max}}",
    ageFrom: "{{min}}+",
  },
  stats: {
    title: "Numbers",
    show: "Show the numbers",
  },
  locked: {
    text: "From the call details",
    edit: "Edit the call",
  },
  banks: {
    title: {
      orange: "Find your youth bank",
      blue: "Choose a Youth Bank",
    },
    lead: {
      orange: "Choose a youth bank where the call is open and apply for an orange grant",
      blue: "Each Youth Bank has its own budget, amount per business, and applicant age, type of business and years in business. Find your Youth Bank below and see how much financial support is available to you. For more details, open the menu in the top right corner, choose “Management zone”, then under “My applications” click “Campus” and find the “Entrepreneurs” section.",
    },
    search: "Search for a bank",
    found: "Banks found: {{shown}} of {{total}}",
    none: "No bank with that name.",
    budget: {
      orange: "Available budget for the orange grant",
      blue: "Available budget for the blue grant",
    },
    inactive: "The call is not active",
  },
  help: {
    title: "Need help?",
    show: "Show the “Need help?” section",
    support: {
      title: "Technical support",
      text: "If you have technical problems, contact our support",
      button: "Contact us",
    },
    application: {
      title: "Application",
      text: "For more questions about the grant, the executive and programme teams of the Youth Banks are there for you",
      button: "Find them in their banks",
    },
  },
  footer: {
    title: "Partner logos and the text at the bottom",
    label: "Partners",
    imageAlt: "Partner logos",
    desktop: "Computer",
    tablet: "Tablet",
    mobile: "Phone",
    noImage: "No image",
    usesDesktop: "No image; the computer image is shown",
    removeImage: "Remove the image",
    imageRemoved: "The image has been removed.",
    text: "Text below the logos",
  },
};
