import type { quizPage as bsQuizPage } from "../bs/quizPage";

export const quizPage: typeof bsQuizPage = {
  signIn: {
    text: "Only signed-in people can fill in this quiz.",
    action: "Sign in",
    register: "Register",
  },
  completeProfile: {
    text: "Complete your personal details before filling in the quiz.",
    action: "Complete details",
  },
  bank: {
    label: "Youth bank",
    choose: "Choose a bank",
  },
  email: "Email",
  keptAnswers: "The answers you have already given are kept.",
  next: "Continue",
  back: "Back",
  finish: "Finish",
  step: "Step {{number}} of {{total}}",
  questionNumber: "{{number}}. {{text}}",
  answerLetter: "{{letter}}) {{text}}",
  textPlaceholder: "Type your answer…",
  already: {
    title: "You have already completed this quiz.",
    submittedAt: "Completed: {{date}}",
    again: "Fill in again",
  },
  done: {
    title: "Thank you for completing the quiz!",
    text: "Your answers have been saved.",
    result: "Result",
  },
  empty: "The quiz has no questions.",
  unavailable: "The quiz is not available right now.",
  block: {
    field: "Quiz",
    choose: "Choose a quiz",
    none: "No quiz has been chosen.",
    noOptions: "There are no published quizzes. Publish one on the Quizzes screen first.",
    missing: "{{title}} (no longer published)",
  },
};
