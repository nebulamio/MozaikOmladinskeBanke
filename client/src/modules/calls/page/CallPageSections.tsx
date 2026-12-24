import type { PublicCallDetails } from "@shared/api/callContract";
import { getTabTitle } from "@shared/pages/pageTitle";
import { useDocumentTitle } from "../../../components/ui/useDocumentTitle";
import { CallBanks } from "./CallBanks";
import { CallBlocks } from "./CallBlocks";
import { CallFooter } from "./CallFooter";
import { CallHelp } from "./CallHelp";
import { CallHero } from "./CallHero";
import { useCallPageValue } from "./useCallPageValue";

/** Naslov kartice browsera: onaj iz SEO podataka, inače naslov poziva. */
function CallTabTitle({ callTitle }: { callTitle: string }) {
  useDocumentTitle(getTabTitle(useCallPageValue("seo"), callTitle));
  return null;
}

/** Cijela stranica poziva; isti prikaz vide posjetilac i osoba koja je uređuje. */
export function CallPageSections({ call }: { call: PublicCallDetails }) {
  return (
    <>
      <CallHero call={call} />
      <CallBlocks />
      <CallBanks call={call} />
      <CallHelp />
      <CallFooter />
      <CallTabTitle callTitle={call.title} />
    </>
  );
}
