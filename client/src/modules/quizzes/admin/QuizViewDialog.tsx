import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { QuizDetails, QuizListItem } from "@shared/api/quizContract";
import {
  QUIZ_NEXT_STATUSES,
  QUIZ_STATUS,
  QUIZ_TITLE_MAX_LENGTH,
  QUIZ_TYPE,
  quizPath,
  type QuizStatus,
} from "@shared/constants/quiz.const";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { useScreenTexts } from "../../access/useScreenTexts";
import { duplicateQuiz, fetchQuiz, updateQuizStatus } from "../quizzes.api";
import { QuizBanksDialog } from "./QuizBanksDialog";
import { QuizContentView } from "./QuizContentView";

interface QuizViewDialogProps {
  quiz: QuizListItem;
  onDuplicated: (title: string) => Promise<void>;
  onClose: () => void;
}

/** Cijeli kviz samo za čitanje, a iznad njega radnje koje osoba smije. */
export function QuizViewDialog({ quiz, onDuplicated, onClose }: QuizViewDialogProps) {
  const { title: screenTitle } = useScreenTexts(SCREEN.QUIZZES);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.quizzes.details(quiz.id),
    queryFn: () => fetchQuiz(quiz.id),
  });
  return (
    <Dialog title={data?.title ?? quiz.title} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {data ? (
        <div className="grid gap-5">
          <QuizActions quiz={data} onDuplicated={onDuplicated} />
          <QuizContentView quiz={data} />
        </div>
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}

type Outcome = { tone: "success" | "error"; text: string };

function QuizActions({ quiz, onDuplicated }: { quiz: QuizDetails; onDuplicated: (title: string) => Promise<void> }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const queryClient = useQueryClient();
  const canEdit = useCan(ACTION.QUIZZES_EDIT);
  const canPublish = useCan(ACTION.QUIZZES_PUBLISH);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [isChoosingBanks, setIsChoosingBanks] = useState(false);
  const { id, title, type, slug, status } = quiz;
  const publicPath = status === QUIZ_STATUS.PUBLISHED && slug !== null ? quizPath(slug) : null;

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.details(id) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.lists }),
    ]);
  const showError = (error: unknown) => setOutcome({ tone: "error", text: getApiErrorMessage(error) });

  const move = useMutation({
    mutationFn: (next: QuizStatus) => updateQuizStatus(id, next),
    onSuccess: async (_, next) => {
      await refresh();
      setOutcome({ tone: "success", text: t(`view.moved.${next}`) });
    },
    onError: showError,
  });
  const duplicate = useMutation({
    mutationFn: async () => {
      const suffix = t("view.copyTitle", { title: "" });
      const copyTitle = t("view.copyTitle", { title: title.slice(0, QUIZ_TITLE_MAX_LENGTH - suffix.length) });
      await duplicateQuiz(id, { title: copyTitle });
      return copyTitle;
    },
    onSuccess: onDuplicated,
    onError: showError,
  });
  const isPending = move.isPending || duplicate.isPending;

  function run(action: () => void): void {
    if (isPending) return;
    setOutcome(null);
    action();
  }

  async function copyLink(path: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(window.location.origin + path);
      setOutcome({ tone: "success", text: t("view.linkCopied") });
    } catch {
      // Browser može zabraniti kopiranje.
      setOutcome({ tone: "error", text: t("view.copyFailed") });
    }
  }

  return (
    <div>
      <Alert tone="success">{outcome?.tone === "success" && outcome.text}</Alert>
      <Alert tone="error">{outcome?.tone === "error" && outcome.text}</Alert>
      <div className="flex flex-wrap gap-2">
        {canPublish &&
          QUIZ_NEXT_STATUSES[status].map((next) => (
            <button
              key={next}
              type="button"
              aria-disabled={isPending}
              onClick={() => run(() => move.mutate(next))}
              className={next === QUIZ_STATUS.PUBLISHED ? BUTTON_STYLE.primary : BUTTON_STYLE.secondary}
            >
              {t(`view.moveTo.${next}`)}
            </button>
          ))}
        {publicPath !== null && (
          <>
            <button type="button" onClick={() => run(() => void copyLink(publicPath))} className={BUTTON_STYLE.secondary}>
              {t("view.copyLink")}
            </button>
            <a href={publicPath} target="_blank" rel="noopener" className={BUTTON_STYLE.secondary}>
              {t("view.openPage")}
            </a>
          </>
        )}
        {canEdit && type === QUIZ_TYPE.RECRUITMENT && (
          <button type="button" aria-disabled={isPending} onClick={() => run(() => setIsChoosingBanks(true))} className={BUTTON_STYLE.secondary}>
            {t("view.banks")}
          </button>
        )}
        {canEdit && (
          <button type="button" aria-disabled={isPending} onClick={() => run(() => duplicate.mutate())} className={BUTTON_STYLE.secondary}>
            {t("view.duplicate")}
          </button>
        )}
      </div>
      {isChoosingBanks && (
        <QuizBanksDialog
          quiz={quiz}
          onSaved={async () => {
            await refresh();
            setIsChoosingBanks(false);
            setOutcome({ tone: "success", text: t("banks.saved") });
          }}
          onClose={() => setIsChoosingBanks(false)}
        />
      )}
    </div>
  );
}
