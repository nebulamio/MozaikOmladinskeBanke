import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { pageEditAction } from "@shared/access/publicPageAccess";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { getPageDefaults } from "@shared/pages/pageTitle";
import {
  PAGE_CONTENT_SCHEMA,
  type PageContent,
  type PageContentInput,
  type PageContentMap,
} from "@shared/validation/pageContent.schema";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { savePageContent } from "../publicPages.api";
import { usePageContent, usePageDraft } from "../usePageContent";
import { EditableContent } from "./EditableContent";

interface EditablePageProps<Key extends PublicPageKey> {
  pageKey: Key;
  /** Važi dok stranica nije nijednom sačuvana. */
  defaultContent: PageContentMap[Key];
  /** Stranica složena od `Editable…` dijelova; ista u pregledu i u uređivanju. */
  children: ReactNode;
}

/** Bilo koja javna stranica; osoba s pravom vidi i dugme za uređivanje. */
export function EditablePage<Key extends PublicPageKey>(props: EditablePageProps<Key>) {
  // Tip stranice i njenog sadržaja važi za poziv; ovdje se svaka obrađuje isto.
  const { pageKey, defaultContent, children }: EditablePageProps<PublicPageKey> = props;
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const queryClient = useQueryClient();
  const canEdit = useCan(pageEditAction(pageKey));
  const saved = usePageDraft(pageKey, canEdit);
  const published = usePageContent(pageKey, !canEdit);
  const { data, error, refetch } = canEdit ? saved : published;

  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;

  return (
    <EditableContent<PageContentInput, PageContent>
      schema={PAGE_CONTENT_SCHEMA[pageKey]}
      content={data.content ?? defaultContent}
      version={canEdit ? saved.data?.version : undefined}
      getSeoDefaults={(current) => getPageDefaults(current, t(`page.${pageKey}`))}
      save={(update) => savePageContent(pageKey, update)}
      reload={() => queryClient.invalidateQueries({ queryKey: queryKeys.publicPages.draft(pageKey) })}
    >
      {children}
    </EditableContent>
  );
}
