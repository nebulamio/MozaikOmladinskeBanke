const BREVO_API_URL = "https://api.brevo.com/v3";
const BREVO_TIMEOUT_MS = 10_000;

/** Greška nosi samo HTTP status i Brevo kod: poruka može sadržavati email ili telefon. */
export async function postToBrevo(apiKey: string, path: string, payload: unknown): Promise<void> {
  const response = await fetch(`${BREVO_API_URL}${path}`, {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json", "api-key": apiKey },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
  });
  if (response.ok) return;
  const body: unknown = await response.json().catch(() => null);
  const code = typeof body === "object" && body !== null && "code" in body ? String(body.code) : "unknown";
  throw new Error(`Brevo rejected ${path}: HTTP ${response.status} (${code})`);
}
