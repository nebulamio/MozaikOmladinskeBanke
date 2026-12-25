import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { ACTION } from "@shared/access/catalog";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { hasErrorKey } from "../../../api/apiError";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useCan, useMyAccess } from "../../access/useMyAccess";
import { useCurrentUser } from "../../auth/useCurrentUser";
import { NotFoundPage } from "../../home/NotFoundPage";
import { fetchArticleDraft, fetchPublicArticle } from "../articles.api";
import { EditableArticle } from "./EditableArticle";

/** Stranica jednog članka (`/nasi-rezultati/:slug`); osoba s pravom na njoj vidi i neobjavljen članak i uređuje ga. */
export function ArticlePage() {
  const params = useParams<{ slug: string }>();
  // Adresa iz tuđeg linka smije imati velika slova.
  const slug = params.slug.toLowerCase();
  const user = useCurrentUser();
  const access = useMyAccess();
  const canView = useCan(ACTION.ARTICLES_VIEW);
  // Dok se ne zna ko gleda, neobjavljen članak bi na tren izgledao kao da ne postoji.
  const isViewerKnown = !user.isLoading && !access.isLoading;

  const draft = useQuery({
    queryKey: queryKeys.articles.draft(slug),
    queryFn: () => fetchArticleDraft(slug),
    enabled: isViewerKnown && canView,
  });
  const published = useQuery({
    queryKey: queryKeys.articles.publicDetails(slug),
    queryFn: () => fetchPublicArticle(slug),
    enabled: isViewerKnown && !canView,
  });
  const { data: article, error, refetch } = canView ? draft : published;

  // Greška ponovnog čitanja ne zatvara već otvoren članak, da se ne izgubi započeto uređivanje.
  if (!article && hasErrorKey(error, ErrorKey.ARTICLE.NOT_FOUND)) return <NotFoundPage />;
  if (!article) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  // Drugi članak na istoj adresi ne nasljeđuje započeto uređivanje.
  return <EditableArticle key={article.id} article={article} />;
}
