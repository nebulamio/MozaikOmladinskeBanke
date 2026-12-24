import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useOwnProfile } from "../useOwnProfile";
import { ProfileForm } from "./ProfileForm";

export function ProfileSection() {
  const { data: profile, error, refetch, isFetchedAfterMount } = useOwnProfile();
  // Forma kreće tek od svježih podataka: polja se pune jednom, pa bi stari keš prepisao izmjenu s drugog uređaja.
  if (profile && isFetchedAfterMount) return <ProfileForm profile={profile} />;
  return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
}
