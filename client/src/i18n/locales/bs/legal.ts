import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import type { BlockPageContent, InitialContent } from "@shared/validation/pageContent.schema";
import type { LegalPageKey } from "../../../modules/legal/legalPages.const";
import { legalToBlocks } from "../../../modules/legal/legalToBlocks";
import { paymentSecurity } from "./paymentSecurity";
import { privacyPolicy } from "./privacyPolicy";
import { termsOfUse } from "./termsOfUse";

/** Početni sadržaj svake pravne stranice, kao blokovi; važi dok ga neko u editoru ne izmijeni. */
export const legal: Record<LegalPageKey, InitialContent<BlockPageContent>> = {
  [PUBLIC_PAGE.TERMS_OF_USE]: legalToBlocks(termsOfUse),
  [PUBLIC_PAGE.PRIVACY_POLICY]: legalToBlocks(privacyPolicy),
  [PUBLIC_PAGE.PAYMENT_SECURITY]: paymentSecurity,
};
