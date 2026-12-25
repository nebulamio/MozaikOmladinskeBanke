import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ACTION } from "@shared/access/catalog";
import type { PublicCallDetails } from "@shared/api/callContract";
import { callPageSchema, EMPTY_CALL_PAGE } from "@shared/validation/callPage.schema";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useCan } from "../../access/useMyAccess";
import { EditableContent } from "../../public-pages/editor/EditableContent";
import { fetchCallPageDraft, saveCallPage } from "../calls.api";
import { CallPageSections } from "./CallPageSections";

/** Stranica poziva; osoba s pravom vidi i dugme za uređivanje. */
export function EditableCallPage({ call }: { call: PublicCallDetails }) {
  const queryClient = useQueryClient();
  const canEdit = useCan(ACTION.PUBLIC_PAGES_EDIT);
  /** Cijeli sadržaj, i sakriveni blokovi, s verzijom; server ga daje samo osobi koja smije uređivati. */
  const saved = useQuery({
    queryKey: queryKeys.calls.page(call.id),
    queryFn: () => fetchCallPageDraft(call.id),
    enabled: canEdit,
  });

  if (canEdit && !saved.data) {
    return saved.error ? <LoadError error={saved.error} onRetry={() => void saved.refetch()} /> : <LoadingState />;
  }

  return (
    <EditableContent
      schema={callPageSchema}
      content={(canEdit ? saved.data?.content : call.page) ?? EMPTY_CALL_PAGE}
      version={canEdit ? saved.data?.version : undefined}
      getSeoDefaults={() => ({ title: call.title, description: call.description })}
      save={(update) => saveCallPage(call.id, update)}
      // Posjetioci čitaju sadržaj iz podataka poziva, pa se osvježava i on.
      reload={async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.calls.page(call.id) }),
          queryClient.invalidateQueries({ queryKey: queryKeys.calls.publicDetails(call.slug) }),
        ]);
      }}
    >
      <CallPageSections call={call} />
    </EditableContent>
  );
}
