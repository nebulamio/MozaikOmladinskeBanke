import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { CallDetails, CallListItem } from "@shared/api/callContract";
import { queryKeys } from "../../../api/queryKeys";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { currentYear } from "../../banks/bankYears";
import { createCall, deleteCall, fetchCall, updateCall } from "../calls.api";
import { CallFormDialog } from "./CallFormDialog";
import { useCallForm } from "./useCallForm";
import { useCallYears } from "./useCallYears";

export type OpenCallDialog = { kind: "create" } | { kind: "edit" | "delete"; call: CallListItem };

interface CallDialogsProps {
  open: OpenCallDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (message: string) => void;
}

export function CallDialogs({ open, onClose, onDone }: CallDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const queryClient = useQueryClient();

  /** Liste i javne stranice poziva; dijalog se zatvara poslije liste, da fokus ne vrati na red kojeg više nema. */
  async function finish(message: string): Promise<void> {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.calls.lists }),
      queryClient.invalidateQueries({ queryKey: queryKeys.calls.allPublicDetails }),
    ]);
    onDone(message);
  }

  if (open.kind === "delete") {
    const { id, title } = open.call;
    return (
      <ConfirmDialog
        title={t("delete.title")}
        text={t("delete.text", { title })}
        confirmLabel={t("delete.confirm")}
        isDangerous
        onConfirm={() => deleteCall(id)}
        onDone={() => finish(t("done.deleted", { title }))}
        onClose={onClose}
      />
    );
  }
  return (
    <LoadedCallDialog
      call={open.kind === "edit" ? open.call : undefined}
      onSaved={(title) => finish(t(open.kind === "edit" ? "done.updated" : "done.created", { title }))}
      onClose={onClose}
    />
  );
}

interface CallDialogProps {
  onSaved: (title: string) => Promise<void>;
  onClose: () => void;
}

/**
 * Forma se otvara tek s učitanim godinama, a postojeći poziv i s podacima sa servera, jer nosi verziju koju server provjerava.
 * Dok je dijalog otvoren, ponovno čitanje ne smije pregaziti započet unos.
 */
function LoadedCallDialog({ call, onSaved, onClose }: CallDialogProps & { call?: CallListItem }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const { title: screenTitle } = useScreenTexts(SCREEN.CALLS);
  const years = useCallYears();
  const details = useQuery({
    queryKey: queryKeys.calls.details(call?.id ?? 0),
    queryFn: () => (call ? fetchCall(call.id) : null),
    enabled: call !== undefined,
    gcTime: 0,
    staleTime: Infinity,
  });
  const title = call?.title ?? t("button.create");

  if (years.data && call === undefined) return <CreateCallDialog years={years.data} onSaved={onSaved} onClose={onClose} />;
  if (years.data && details.data) {
    return <EditCallDialog call={details.data} years={years.data} onSaved={onSaved} onClose={onClose} />;
  }
  const failed = years.error ? years : details.error ? details : null;
  return (
    <Dialog title={title} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {failed?.error ? <LoadError error={failed.error} onRetry={() => void failed.refetch()} /> : <LoadingState />}
    </Dialog>
  );
}

function CreateCallDialog({ years, onSaved, onClose }: CallDialogProps & { years: readonly number[] }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const year = currentYear();
  const callForm = useCallForm({ defaultYear: years.includes(year) ? year : undefined, save: createCall, onSaved });
  return <CallFormDialog title={t("button.create")} callForm={callForm} years={years} onClose={onClose} />;
}

function EditCallDialog({ call, years, onSaved, onClose }: CallDialogProps & { call: CallDetails; years: readonly number[] }) {
  const callForm = useCallForm({
    call,
    save: (input) => updateCall(call.id, { ...input, version: call.version }),
    onSaved,
  });
  // Godina poziva se nudi i kad je više nijedna banka nema.
  const offeredYears = years.includes(call.year) ? years : [...years, call.year].sort((first, second) => second - first);
  return <CallFormDialog title={call.title} callForm={callForm} years={offeredYears} callId={call.id} onClose={onClose} />;
}
