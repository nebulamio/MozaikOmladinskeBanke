import compression from "compression";
import express, { type Express, type RequestHandler } from "express";
import { API_PREFIX, API_ROUTES } from "@shared/constants/apiRoutes.const";
import { env } from "../config/env";
import { accountRoutes } from "../modules/account/account.routes";
import { accessRoutes } from "../modules/access/access.routes";
import { articlesRoutes } from "../modules/articles/articles.routes";
import { authRoutes } from "../modules/auth/auth.routes";
import { publicBanksRoutes } from "../modules/banks/public/publicBanks.routes";
import { bankTeamRoutes } from "../modules/banks/team/bankTeam.routes";
import { banksRoutes } from "../modules/banks/banks.routes";
import { callsRoutes } from "../modules/calls/calls.routes";
import { imagesRoutes } from "../modules/images/images.routes";
import { notificationEmailsRoutes } from "../modules/notification-emails/notificationEmails.routes";
import { notificationTemplatesRoutes } from "../modules/notification-templates/notificationTemplates.routes";
import { packagesRoutes } from "../modules/packages/packages.routes";
import { publicPagesRoutes } from "../modules/public-pages/publicPages.routes";
import { quizzesRoutes } from "../modules/quizzes/quizzes.routes";
import { securityRoutes } from "../modules/security/security.routes";
import { supportRoutes } from "../modules/support/support.routes";
import { userAccessRoutes } from "../modules/user-access/userAccess.routes";
import { userBanksRoutes } from "../modules/user-banks/userBanks.routes";
import { usersRoutes } from "../modules/users/users.routes";
import { accessGate } from "./accessGate";
import { requireTrustedOrigin } from "./csrf";
import { apiNotFound, errorHandler } from "./errorHandler";
import { mountRoutes } from "./route";
import { securityHeaders } from "./securityHeaders";

/** Stranica s mnogo blokova, tekst šablona, kviz i njegovi odgovori mogu biti veći od zadanih 100 kB. */
const LONG_TEXT_BODY_LIMIT = "1mb";

export type ClientAttacher = (app: Express) => void | Promise<void>;

/** API odgovori nose podatke osobe, pa ih ni browser ni proxy ne smiju čuvati. */
const noStore: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

/**
 * Redoslijed je ugovor: zaglavlja → kompresija → blokirane adrese i zemlje → provjera porijekla → JSON → API rute → API 404 → klijent → handler grešaka.
 * Rute modula idu kroz `mountRoutes` prije `apiNotFound`.
 */
export async function createApp(options: {
  isProduction: boolean;
  attachClient: ClientAttacher;
}): Promise<Express> {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUSTED_PROXY_HOPS);
  app.use(securityHeaders({ isProduction: options.isProduction, hasTagManager: env.APP_GTM_ID !== undefined }));
  app.use(compression());
  app.use(accessGate);

  app.use(API_PREFIX, noStore, requireTrustedOrigin);
  app.use(
    [
      API_ROUTES.PUBLIC_PAGES.CONTENT,
      API_ROUTES.CALLS.PAGE,
      API_ROUTES.ARTICLES.PAGE,
      API_ROUTES.NOTIFICATION_TEMPLATES.DETAILS,
      API_ROUTES.QUIZZES.LIST,
      API_ROUTES.QUIZZES.DETAILS,
      API_ROUTES.PUBLIC_QUIZZES.SUBMISSIONS,
    ],
    express.json({ limit: LONG_TEXT_BODY_LIMIT }),
  );
  app.use(API_PREFIX, express.json());
  mountRoutes(app, [
    ...authRoutes,
    ...accountRoutes,
    ...accessRoutes,
    ...usersRoutes,
    ...packagesRoutes,
    ...userAccessRoutes,
    ...userBanksRoutes,
    ...banksRoutes,
    ...publicBanksRoutes,
    ...bankTeamRoutes,
    ...callsRoutes,
    ...articlesRoutes,
    ...notificationTemplatesRoutes,
    ...notificationEmailsRoutes,
    ...imagesRoutes,
    ...publicPagesRoutes,
    ...quizzesRoutes,
    ...supportRoutes,
    ...securityRoutes,
  ]);
  app.use(API_PREFIX, apiNotFound);

  await options.attachClient(app);

  app.use(errorHandler);
  return app;
}
