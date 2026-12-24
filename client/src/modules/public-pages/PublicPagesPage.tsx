import { SCREEN } from "@shared/access/catalog";
import { PageListScreen } from "./PageListScreen";

export const PublicPagesPage = () => <PageListScreen screen={SCREEN.PUBLIC_PAGES} />;
export const LegalPagesPage = () => <PageListScreen screen={SCREEN.LEGAL_PAGES} />;
