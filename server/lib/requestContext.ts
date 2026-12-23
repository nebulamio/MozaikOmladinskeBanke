/** Podaci o zahtjevu za dnevnike i ograničenje pokušaja; servisi i repozitoriji ne znaju za Express. */
export interface RequestContext {
  ip: string | null;
  userAgent: string | null;
}
