import { PageHero } from "../../components/ui/PageHero";
import { PlaceholderNotice } from "./PlaceholderNotice";

/** Stranica koja ima mjesto u meniju, a sadržaj dobija sa svojim modulom. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="mx-auto w-full max-w-screen">
      <PageHero title={title} />
      <div className="mt-4 rounded-panel border border-divider bg-card shadow-panel">
        <PlaceholderNotice />
      </div>
    </div>
  );
}
