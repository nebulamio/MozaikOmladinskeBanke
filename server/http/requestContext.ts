import type { Request } from "express";
import { USER_AGENT_MAX_LENGTH } from "@shared/constants/request.const";
import { normalizeIp } from "@shared/security/ipRange";
import type { RequestContext } from "../lib/requestContext";

export function getRequestContext(req: Request): RequestContext {
  // Adresa iz zaglavlja proxyja može biti bilo šta, a kolona `inet` prima samo ispravnu.
  const ip = req.ip === undefined ? null : normalizeIp(req.ip);
  return { ip, userAgent: req.get("user-agent")?.slice(0, USER_AGENT_MAX_LENGTH) ?? null };
}
