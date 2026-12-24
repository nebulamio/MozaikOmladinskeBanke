import type { CallPageContent } from "@shared/validation/callPage.schema";
import { usePageValue } from "../../public-pages/editor/PageContentContext";

/** Dio sadržaja stranice poziva, s tipom iz njene sheme. */
export const useCallPageValue = <TKey extends keyof CallPageContent & string>(key: TKey) =>
  usePageValue<CallPageContent[TKey]>(key);
