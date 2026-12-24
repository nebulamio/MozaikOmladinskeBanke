import type { RequestContext } from "../../lib/requestContext";

/** Ko mijenja pravila i odakle; oboje ide u trag izmjene. */
export interface SecurityActor {
  userId: number;
  context: RequestContext;
}
