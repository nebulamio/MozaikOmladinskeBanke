import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import type { publicPages as bsPublicPages } from "../bs/publicPages";

export const publicPages: typeof bsPublicPages = {
  page: {
    landing: "Home page for visitors",
  },
  editor: {
    title: "Editing the page",
    edit: "Edit page",
    saved: "The page has been saved.",
    leaveTitle: "Unsaved changes",
    leaveText: "If you leave, your changes to the page will be lost.",
    leaveConfirm: "Discard changes",
  },
  section: {
    hero: "Introduction",
    why: "Why",
    how: "How",
    what: "What",
    callToAction: "Get started",
  },
  field: {
    title: "Title",
    subtitle: "Subtitle",
    statsTitle: "Title above the numbers",
    statValue: "Number {{number}}",
    statLabel: "Number {{number}} description",
    sectionTitle: "Section title",
    sectionDescription: "Section description",
    cardTitle: "Card {{number}} title",
    cardDescription: "Card {{number}} description",
    buttonLabel: "Button text",
    buttonLink: "Button link",
  },
  landing: {
    hero: {
      title: "Develop future skills by contributing to your community or building an innovative business",
      subtitle:
        "Whether you lead a project or grow your own business, your work and results will be visible and your skills verified",
      button: { label: "Start your skills journey", link: CLIENT_ROUTE.SIGN_IN },
      statsTitle: "Mozaik Youth Banks in numbers:",
      stats: [
        { value: "6,000+", label: "Completed projects" },
        { value: "550+", label: "Supported businesses" },
        { value: "88,000+", label: "Volunteers" },
      ],
    },
    why: {
      title: "WHY Mozaik Youth Banks?",
      description:
        "You don't intend to sit and wait for a 'better tomorrow' or be another 'brain' leaving in search of a better life. Instead, you take responsibility, show initiative and create real value for yourself and your community",
      cards: [
        { title: "You develop future skills (soft skills and hard skills)", description: "" },
        { title: "You create positive change locally and/or develop an innovative business", description: "" },
        { title: "You gain practical experience and take a significant career step", description: "" },
      ],
    },
    how: {
      title: "HOW do we support you?",
      description:
        "Since 2008 we have carried out socially responsible projects and supported business development across BiH. Building on that experience, we have created a proven, comprehensive system that gives you maximum help and support",
      cards: [
        { title: "Orange grant up to BAM 3,000", description: "" },
        { title: "Blue grant up to BAM 10,000", description: "" },
        { title: "Education, mentoring and networking", description: "" },
      ],
    },
    what: {
      title: "WHAT do you get?",
      description:
        "You get the opportunity to develop yourself, your community and/or your business and take a step that will be a game-changer in your career",
      cards: [
        { title: "You develop and verify future skills by contributing to your community", description: "" },
        { title: "You develop entrepreneurial skills and start or grow your innovative business", description: "" },
        { title: "You gain a reputation and recognition that sets you apart in the business world", description: "" },
      ],
    },
    callToAction: {
      title: "Start your skills journey",
      description: "Don't wait any longer. Your development starts today through practical projects.",
      button: { label: "Start now", link: CLIENT_ROUTE.SIGN_IN },
    },
  },
};
