import { useId } from "react";
import { PageTitle } from "../../components/ui/PageTitle";
import { PlaceholderNotice } from "./PlaceholderNotice";

/** Javna stranica u pripremi: samo poruka, bez zaglavlja ekrana, jer uz nju nema bočnog menija. */
export function PublicPlaceholderPage({ title }: { title: string }) {
  const titleId = useId();
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <PageTitle id={titleId} title={title} className="sr-only" />
      <PlaceholderNotice />
    </div>
  );
}
