const BREVO_API_URL = "https://api.brevo.com/v3";
const BREVO_TIMEOUT_MS = 10_000;

/** Node uz „fetch failed“ pravi razlog (npr. ECONNREFUSED) stavlja u `cause`; istek vremena je `TimeoutError`. */
function networkErrorCode(error: unknown): string {
  if (!(error instanceof Error)) return "unknown";
  const { cause } = error;
  return cause instanceof Error && "code" in cause ? String(cause.code) : error.name;
}

/** Vraća tijelo odgovora (`null` ako ga nema). Greška nosi samo HTTP status i Brevo kod: poruka može sadržavati email ili telefon. */
export async function postToBrevo(apiKey: string, path: string, payload: unknown): Promise<unknown> {
  const response = await fetch(`${BREVO_API_URL}${path}`, {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json", "api-key": apiKey },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
  }).catch((error: unknown) => {
    throw new Error(`Brevo unreachable ${path}: ${networkErrorCode(error)}`);
  });
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) return body;
  const code = typeof body === "object" && body !== null && "code" in body ? String(body.code) : "unknown";
  throw new Error(`Brevo rejected ${path}: HTTP ${response.status} (${code})`);
}
