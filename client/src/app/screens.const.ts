import type { ComponentType } from "react";
import { SCREEN, type ScreenKey } from "@shared/access/catalog";
import { BankPeoplePage } from "../modules/banks/team/BankPeoplePage";
import { BanksPage } from "../modules/banks/BanksPage";
import { NotificationLogPage } from "../modules/notifications/NotificationLogPage";
import { NotificationTemplatesPage } from "../modules/notifications/NotificationTemplatesPage";
import { PackagesPage } from "../modules/packages/PackagesPage";
import { LegalPagesPage, PublicPagesPage } from "../modules/public-pages/PublicPagesPage";
import { SupportPage } from "../modules/support/SupportPage";
import { UserAccessPage } from "../modules/user-access/UserAccessPage";
import { UserBanksPage } from "../modules/user-banks/UserBanksPage";
import { UsersPage } from "../modules/users/UsersPage";
import { SCREEN_ROUTE } from "./clientRoutes.const";

/** Svaki ekran iz kataloga ima adresu i stranicu; meni i rute se prave odavde. */
export const SCREEN_PAGE: Record<ScreenKey, { path: string; Page: ComponentType }> = {
  [SCREEN.BANKS]: { path: SCREEN_ROUTE[SCREEN.BANKS], Page: BanksPage },
  [SCREEN.BANK_PEOPLE]: { path: SCREEN_ROUTE[SCREEN.BANK_PEOPLE], Page: BankPeoplePage },
  [SCREEN.USERS]: { path: SCREEN_ROUTE[SCREEN.USERS], Page: UsersPage },
  [SCREEN.PACKAGES]: { path: SCREEN_ROUTE[SCREEN.PACKAGES], Page: PackagesPage },
  [SCREEN.USER_BANKS]: { path: SCREEN_ROUTE[SCREEN.USER_BANKS], Page: UserBanksPage },
  [SCREEN.USER_ACCESS]: { path: SCREEN_ROUTE[SCREEN.USER_ACCESS], Page: UserAccessPage },
  [SCREEN.NOTIFICATION_TEMPLATES]: {
    path: SCREEN_ROUTE[SCREEN.NOTIFICATION_TEMPLATES],
    Page: NotificationTemplatesPage,
  },
  [SCREEN.NOTIFICATION_LOG]: { path: SCREEN_ROUTE[SCREEN.NOTIFICATION_LOG], Page: NotificationLogPage },
  [SCREEN.PUBLIC_PAGES]: { path: SCREEN_ROUTE[SCREEN.PUBLIC_PAGES], Page: PublicPagesPage },
  [SCREEN.LEGAL_PAGES]: { path: SCREEN_ROUTE[SCREEN.LEGAL_PAGES], Page: LegalPagesPage },
  [SCREEN.SUPPORT]: { path: SCREEN_ROUTE[SCREEN.SUPPORT], Page: SupportPage },
};
