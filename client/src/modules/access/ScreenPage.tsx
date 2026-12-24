import type { ReactNode } from "react";
import type { ScreenKey } from "@shared/access/catalog";
import { Alert } from "../../components/ui/Alert";
import { PageHero } from "../../components/ui/PageHero";
import { getScreenIcon } from "./moduleIcons.const";
import { useScreenTexts } from "./useScreenTexts";

interface ScreenPageProps {
  screen: ScreenKey;
  /** Poruka poslije uspješne radnje. */
  successMessage?: string | null;
  /** Brojevi iznad kartice sa sadržajem. */
  summary?: ReactNode;
  children: ReactNode;
}

/** Ekran iz kataloga: zaglavlje s nazivom i bijela kartica sa sadržajem. */
export function ScreenPage({ screen, successMessage, summary, children }: ScreenPageProps) {
  const { title, breadcrumb } = useScreenTexts(screen);
  return (
    <div className="mx-auto w-full max-w-screen">
      <PageHero title={title} icon={getScreenIcon(screen)} breadcrumb={breadcrumb} />
      <div className="mt-4">
        <Alert tone="success">{successMessage}</Alert>
      </div>
      {summary && <div className="mb-4">{summary}</div>}
      <div className="overflow-hidden rounded-panel border border-divider bg-card shadow-panel">{children}</div>
    </div>
  );
}
