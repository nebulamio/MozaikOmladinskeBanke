import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { MS_PER_MINUTE } from "@shared/constants/time.const";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db } from "../../db/client";
import { runInBackground } from "../../lib/background";
import type { RequestContext } from "../../lib/requestContext";
import { ipSubject } from "../../rate-limit/clientSubject";
import { increaseHitCount } from "./accessRules.repository";
import { REJECTION, type Rejection } from "./accessRules.service";

/** Najduža adresa zahtjeva koja se upisuje; šalje je posjetilac. */
const PATH_MAX_LENGTH = 200;
const RECORD_INTERVAL_MS = MS_PER_MINUTE;
/** Najviše zapisa u jednom intervalu na ovoj instanci, i kad napad dolazi s mnogo adresa. */
const RECORDS_PER_INTERVAL_MAX = 300;

const recorded = { subjects: new Set<string>(), since: 0 };

/** Najviše jedan zapis po adresi u intervalu, da napad ne puni bazu. */
function shouldRecord(subject: string): boolean {
  const now = Date.now();
  if (now - recorded.since >= RECORD_INTERVAL_MS) {
    recorded.subjects.clear();
    recorded.since = now;
  }
  const { subjects } = recorded;
  if (subjects.has(subject) || subjects.size >= RECORDS_PER_INTERVAL_MAX) return false;
  subjects.add(subject);
  return true;
}

async function save(rejection: Rejection, visit: RejectedVisit): Promise<void> {
  const { context, method } = visit;
  const request = { method, path: visit.path.slice(0, PATH_MAX_LENGTH) };
  if (rejection.kind === REJECTION.COUNTRY) {
    const { countryCode } = rejection;
    await insertSecurityEvent(db, {
      type: SECURITY_EVENT_TYPE.COUNTRY_REJECTED,
      metadata: { countryCode, ...request },
      context,
    });
    return;
  }
  const { blockId, range } = rejection;
  await db.transaction(async (tx) => {
    await increaseHitCount(tx, blockId);
    await insertSecurityEvent(tx, { type: SECURITY_EVENT_TYPE.ADDRESS_REJECTED, metadata: { range, ...request }, context });
  });
}

interface RejectedVisit {
  context: RequestContext;
  method: string;
  path: string;
}

/** Odgovor ne čeka upis. */
export function recordRejectedVisit(rejection: Rejection, visit: RejectedVisit): void {
  if (!shouldRecord(`${rejection.kind}|${ipSubject(visit.context.ip)}`)) return;
  runInBackground("rejected visit", () => save(rejection, visit));
}
