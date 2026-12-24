import { APP_NAME } from "@shared/constants/app.const";
import { env } from "../../config/env";

/** Ime pošiljaoca; isto piše u zaglavlju, potpisu i podnožju emaila. */
export const senderName = env.APP_SENDER_NAME ?? APP_NAME;
