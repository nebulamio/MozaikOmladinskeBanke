import { HTTP_STATUS } from "../errors/httpStatus.const";

const BREVO_API_URL = "https://api.brevo.com/v3";
const BREVO_TIMEOUT_MS = 10_000;

/** Node uz „fetch failed“ pravi razlog (npr. ECONNREFUSED) stavlja u `cause`; istek vremena je `TimeoutError`. */
function networkErrorCode(error: unknown): string {
  if (!(error instanceof Error)) return "unknown";
  const { cause } = error;
  return cause instanceof Error && "code" in cause ? String(cause.code) : error.name;
}


/** `label` ide u poruku greške umjesto putanje kad putanja nosi email. */
async function requestBrevo(apiKey: string, label: string, path: string, init: RequestInit): Promise<Response> {
  return fetch(`${BREVO_API_URL}${path}`, {
    ...init,
    headers: { accept: "application/json", "content-type": "application/json", "api-key": apiKey },
    signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
  }).catch((error: unknown) => {
    throw new Error(`Brevo unreachable ${label}: ${networkErrorCode(error)}`);
  });
}

/** Greška nosi samo HTTP status i Brevo kod: poruka može sadržavati email ili telefon. */
function rejection(label: string, response: Response, body: unknown): Error {
  const code = typeof body === "object" && body !== null && "code" in body ? String(body.code) : "unknown";
  return new Error(`Brevo rejected ${label}: HTTP ${response.status} (${code})`);
}

/** Vraća tijelo odgovora (`null` ako ga nema). */
export async function postToBrevo(apiKey: string, path: string, payload: unknown): Promise<unknown> {
  const response = await requestBrevo(apiKey, path, path, { method: "POST", body: JSON.stringify(payload) });
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) return body;
  throw rejection(path, response, body);
}

/** Kontakt kojeg u Brevu nema smatra se obrisanim. */
export async function deleteBrevoContact(apiKey: string, email: string): Promise<void> {
  const label = "/contacts/:email";
  const response = await requestBrevo(apiKey, label, `/contacts/${encodeURIComponent(email)}`, { method: "DELETE" });
  if (response.ok || response.status === HTTP_STATUS.NOT_FOUND) return;
  throw rejection(label, response, await response.json().catch(() => null));
}
