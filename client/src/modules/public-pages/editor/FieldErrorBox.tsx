import { FieldError } from "../../../components/form/FieldLabel";

/** `isLive`: greška se pojavi bez čuvanja, pa je čitač ekrana mora najaviti. */
interface FieldErrorBoxProps {
  id?: string;
  message: string | undefined;
  isLive?: boolean;
}

/** Greška na svijetloj podlozi, da se čita i na tamnoj cjelini. */
export function FieldErrorBox({ id, message, isLive = false }: FieldErrorBoxProps) {
  return (
    <div role={isLive ? "alert" : undefined} className={message ? "mt-2 rounded-field bg-danger-soft px-2 py-1 text-left" : ""}>
      <FieldError id={id} message={message} />
    </div>
  );
}
