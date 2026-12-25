import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BankTeamMemberInput } from "@shared/validation/bankTeam.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { BankYearRef } from "../banks.api";
import { addTeamMember, fetchBankOptions, fetchTeam } from "./bankTeam.api";

export function useBankTeam(ref: BankYearRef) {
  return useQuery({ queryKey: queryKeys.bankTeam.team(ref.id, ref.year), queryFn: () => fetchTeam(ref) });
}

/** Banke koje imaju izabranu godinu. */
export function useBankOptions(year: number) {
  return useQuery({ queryKey: queryKeys.bankTeam.bankOptions(year), queryFn: () => fetchBankOptions(year) });
}

/** Poslije izmjene tima: tim i Ljudi se čitaju ponovo prije nego što se radnja završi, a ostale liste usput. */
export function useRefreshTeam() {
  const queryClient = useQueryClient();
  return async function refresh(): Promise<void> {
    // Tim se vidi i u listi banaka i na „Osobe i banke“, broj osoba uz paket uloge, a paket uloge uz osobu na „Osobe i ekrani“ i „Korisnici“.
    const affected = [
      queryKeys.banks.lists,
      queryKeys.userBanks.lists,
      queryKeys.packages.all,
      queryKeys.userAccess.all,
      queryKeys.users.all,
    ];
    for (const queryKey of affected) void queryClient.invalidateQueries({ queryKey });
    await queryClient.invalidateQueries({ queryKey: queryKeys.bankTeam.all });
  };
}

/** Kroz `useMutation`, da istekla sesija, oduzeto pravo i tuđa izmjena tima odmah osvježe prikaz. */
export function useAddTeamMember() {
  const refresh = useRefreshTeam();
  const { mutateAsync } = useMutation({
    mutationFn: async ({ ref, member }: { ref: BankYearRef; member: BankTeamMemberInput }) => {
      await addTeamMember(ref, member);
      await refresh();
    },
  });
  return mutateAsync;
}
