import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { hasErrorKey } from "../../../api/apiError";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { NotFoundPage } from "../../home/NotFoundPage";
import { fetchPublicCall } from "../calls.api";
import { PAGE_STYLE } from "./callPageStyles";
import { EditableCallPage } from "./EditableCallPage";

/** Javna stranica jednog poziva (`/pozivi/:slug`); svi je čitaju, a osoba s pravom je na istoj adresi i uređuje. */
export function CallPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: call, error, refetch } = useQuery({
    queryKey: queryKeys.calls.publicDetails(slug),
    queryFn: () => fetchPublicCall(slug),
  });

  // Greška ponovnog čitanja ne zatvara već otvoren poziv, da se ne izgubi započeto uređivanje.
  if (!call && hasErrorKey(error, ErrorKey.CALL.NOT_FOUND)) return <NotFoundPage />;
  if (!call) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  return (
    <div className={PAGE_STYLE}>
      {/* Drugi poziv na istoj adresi ne nasljeđuje započeto uređivanje. */}
      <EditableCallPage key={call.id} call={call} />
    </div>
  );
}
