import { useTranslation } from "react-i18next";
import { ChevronIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import type { HelpArticleKey, HelpArticleText } from "./help.const";

const LIST_STYLE = "space-y-1.5 pl-5";

function HelpArticle({ articleKey }: { articleKey: HelpArticleKey }) {
  const { t } = useTranslation(I18N_NAMESPACE.HELP);
  const { title, steps, points, note }: HelpArticleText = t(`article.${articleKey}`, { returnObjects: true });

  return (
    <details className="group rounded-field border border-divider bg-card px-4">
      <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-3 py-2 font-semibold [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 wrap-anywhere">{title}</span>
        <ChevronIcon className="size-4 shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none" />
      </summary>
      <div className="space-y-3 pb-4 leading-relaxed">
        {steps && (
          <ol className={`list-decimal ${LIST_STYLE}`}>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        {points && (
          <ul className={`list-disc ${LIST_STYLE}`}>
            {points.map(({ label, text }) => (
              <li key={label}>
                <strong>{label}</strong> {text}
              </li>
            ))}
          </ul>
        )}
        <p>{note}</p>
      </div>
    </details>
  );
}

/** Česta pitanja jedne teme; klik na pitanje otvara odgovor. */
export function HelpTopic({ articles }: { articles: readonly HelpArticleKey[] }) {
  return (
    <div className="space-y-3">
      {articles.map((articleKey) => (
        <HelpArticle key={articleKey} articleKey={articleKey} />
      ))}
    </div>
  );
}
