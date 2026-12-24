import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { Alert } from "../ui/Alert";

/** Greška unutar kartice s listom; razmak postoji samo dok ima poruke. */
export function ListAlert({ error }: { error: unknown }) {
  return (
    <div className={error ? "px-3.5 pt-3.5" : undefined}>
      <Alert tone="error">{error ? getApiErrorMessage(error) : null}</Alert>
    </div>
  );
}
