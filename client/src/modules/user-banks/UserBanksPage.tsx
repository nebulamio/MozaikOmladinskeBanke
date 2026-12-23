import { SCREEN } from "@shared/access/catalog";
import { ScreenPage } from "../access/ScreenPage";
import { PlaceholderNotice } from "../placeholder/PlaceholderNotice";

/** Sadržaj dolazi s modulom Banke. */
export function UserBanksPage() {
  return (
    <ScreenPage screen={SCREEN.USER_BANKS}>
      <PlaceholderNotice />
    </ScreenPage>
  );
}
