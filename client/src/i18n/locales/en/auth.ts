import { PASSWORD_RULE } from "@shared/constants/password.const";
import { GENDER, SOCIAL_CATEGORY } from "@shared/constants/user.const";
import type { auth as bsAuth } from "../bs/auth";

export const auth: typeof bsAuth = {
  slogan: "Develop future skills by contributing to your community or building an innovative business",
  switch: {
    label: "Sign in or register",
    signIn: "Sign in",
    register: "Register",
  },
  field: {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    password: "Password",
    newPassword: "New password",
    passwordConfirmation: "Confirm password",
    phone: "Phone number",
    phonePlaceholder: "+387 61 234 567",
    city: "City",
    birthDate: "Date of birth",
    gender: "Gender",
    socialCategories: "Do you belong to any of these groups?",
    socialCategoriesHint:
      "This information is confidential, available only to the Mozaik Foundation, and helps us make activities accessible and supportive for all participants.",
    code: "Code from the email",
  },
  gender: {
    [GENDER.FEMALE]: "Female",
    [GENDER.MALE]: "Male",
    [GENDER.OTHER]: "Other",
  },
  socialCategory: {
    [SOCIAL_CATEGORY.DISABILITY]: "I am a person with a disability",
    [SOCIAL_CATEGORY.ETHNIC_MINORITY]: "I belong to a national or ethnic minority",
    [SOCIAL_CATEGORY.RURAL_AREA]: "I live in a rural or remote area",
    [SOCIAL_CATEGORY.LOW_SOCIO_ECONOMIC]: "I have a lower socio-economic status",
    [SOCIAL_CATEGORY.NONE]: "None of the above",
  },
  passwordRules: {
    label: "Password rules",
    met: "met",
    notMet: "not met",
  },
  passwordRule: {
    [PASSWORD_RULE.MIN_LENGTH]: "{{passwordMinLength}}+ characters",
    [PASSWORD_RULE.UPPERCASE]: "uppercase letter",
    [PASSWORD_RULE.LOWERCASE]: "lowercase letter",
    [PASSWORD_RULE.DIGIT]: "number",
    [PASSWORD_RULE.SPECIAL]: "special character",
  },
  register: {
    title: "Register",
    credentials: "Sign-in details",
    about: "About you",
    terms: "I accept the <terms>Terms of Use</terms> and the <privacy>Privacy Policy</privacy>",
    submit: "Register",
    hasAccount: "Already have an account?",
    signIn: "Sign in",
  },
  completeProfile: {
    title: "Complete your details",
    submit: "Save",
  },
  signIn: {
    title: "Sign in",
    submit: "Sign in",
    forgot: "Forgot password?",
    noAccount: "No account yet?",
    register: "Register",
    verificationInterrupted: "Sign in to continue verifying your email.",
  },
  verify: {
    title: "Verify your email",
    sentTo: "The code was sent to <email>{{email}}</email>. It is valid for {{codeTtlMinutes}} minutes.",
    enterLatest:
      "Enter the latest code sent to <email>{{email}}</email>. A code is valid for {{codeTtlMinutes}} minutes after it is sent.",
    submit: "Verify",
    notReceived: "Did not get the code? Check your inbox and spam folder.",
    resend: "Send a new code",
    resendIn: "New code in {{seconds}} s",
    resent: "If the account is not verified, a new code has been sent.",
    changeEmail: "Wrong email? Register again",
  },
  forgot: {
    title: "Forgot password",
    submit: "Send code",
    back: "Back to sign in",
  },
  reset: {
    title: "New password",
    sentTo: "If the account exists, the code was sent to <email>{{email}}</email>. It is valid for {{codeTtlMinutes}} minutes.",
    submit: "Save password",
    notReceived: "Did not get the code?",
    requestNew: "Request a new code",
    linkExpired: "Is the link no longer valid?",
    requestCode: "Request a code for a new password",
    doneTitle: "The password has been changed",
    doneText: "All sessions on that account have been signed out.",
    signIn: "Sign in",
  },
  signedIn: {
    signOut: "Sign out",
  },
};
