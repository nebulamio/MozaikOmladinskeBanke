import { useTranslation } from "react-i18next";
import type { PublicCall } from "@shared/api/callContract";
import type { CallPageContent } from "@shared/validation/callPage.schema";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditorInput } from "../../public-pages/editor/EditorInput";
import { EDITOR_BOX_STYLE } from "../../public-pages/editor/editorStyles";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { HIDDEN_PART_STYLE } from "./callPageStyles";
import { useCallPageValue } from "./useCallPageValue";
import { useDefaultCallStats } from "./useDefaultCallStats";
import { VisibilitySwitch } from "./VisibilitySwitch";

/** Stranica ima tačno tri brojke; shema ih drži kao trojku. */
const STAT_INDEXES = [0, 1, 2] as const;
/** Boje tri polja s brojkom, redom. */
const STAT_TONES = ["bg-brand-strong text-on-brand", "bg-accent text-ink", "bg-accent-strong text-ink"] as const;
const TILE_STYLE = "flex min-h-24 min-w-0 flex-col justify-end rounded-panel px-3.5 py-3.5 sm:min-h-29 sm:px-5 sm:py-4";

/** Tri brojke ispod uvoda. Prazna brojka ili opis prikazuje podatak iz poziva. */
export function CallStats({ call }: { call: PublicCall }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const isEditing = useIsEditing();
  const hasStats = useCallPageValue("hasStats");
  const stats = useCallPageValue("stats");
  const defaults = useDefaultCallStats(call);
  if (!hasStats && !isEditing) return null;

  return (
    <div className="col-span-full min-w-0">
      {isEditing && <VisibilitySwitch name="hasStats" label={t("stats.show")} className="mb-1" />}
      <ul
        aria-label={t("stats.title")}
        className={`grid gap-2 sm:grid-cols-3 ${isEditing ? "" : "grid-cols-2"} ${hasStats ? "" : HIDDEN_PART_STYLE}`}
      >
        {STAT_INDEXES.map((index) => (
          <li key={index} className={`${TILE_STYLE} ${STAT_TONES[index]} ${isEditing ? "" : "max-sm:first:col-span-2"}`}>
            {isEditing ? (
              <StatFields index={index} fallback={defaults[index]} />
            ) : (
              <>
                <p className="font-heading text-2xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-4xl">
                  {stats[index].value || defaults[index].value}
                </p>
                <p className="text-base wrap-anywhere">{stats[index].label || defaults[index].label}</p>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface StatFieldsProps {
  index: number;
  /** Ono što se prikazuje dok je polje prazno. */
  fallback: CallPageContent["stats"][number];
}

function StatFields({ index, fallback }: StatFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const number = index + 1;
  return (
    <div className={`grid gap-3 ${EDITOR_BOX_STYLE}`}>
      <EditorInput name={`stats.${index}.value`} label={t("field.statValue", { number })} placeholder={fallback.value} isOptional />
      <EditorInput name={`stats.${index}.label`} label={t("field.statLabel", { number })} placeholder={fallback.label} isOptional />
    </div>
  );
}
