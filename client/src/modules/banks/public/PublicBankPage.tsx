import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { hasErrorKey } from "../../../api/apiError";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { NotFoundPage } from "../../home/NotFoundPage";
import { BankProfile } from "./BankProfile";
import { fetchPublicBank } from "./publicBanks.api";

/** Javna stranica jedne banke (`/omladinske-banke/:slug`). */
export function PublicBankPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: bank, error, refetch } = useQuery({
    queryKey: queryKeys.banks.publicDetails(slug),
    queryFn: () => fetchPublicBank(slug),
  });

  if (hasErrorKey(error, ErrorKey.BANK.NOT_FOUND)) return <NotFoundPage />;
  if (!bank) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  // Druga banka na istoj adresi kreće od svoje najnovije godine.
  return <BankProfile key={bank.slug} bank={bank} />;
}
