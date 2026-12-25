import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { QuizDetails, QuizListItem } from "@shared/api/quizContract";
import { queryKeys } from "../../../api/queryKeys";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { createQuiz, deleteQuiz, fetchQuiz, updateQuiz } from "../quizzes.api";
import { QuizFormDialog } from "./QuizFormDialog";
import { QuizViewDialog } from "./QuizViewDialog";
import { useQuizForm } from "./useQuizForm";

export type OpenQuizDialog = { kind: "create" } | { kind: "view" | "edit" | "delete"; quiz: QuizListItem };

interface QuizDialogsProps {
  open: OpenQuizDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (message: string) => void;
}

export function QuizDialogs({ open, onClose, onDone }: QuizDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const queryClient = useQueryClient();

  /** Dijalog se zatvara poslije liste, da fokus ne vrati na red kojeg više nema. */
  async function finish(message: string): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.lists });
    onDone(message);
  }

  switch (open.kind) {
    case "create":
      return <CreateQuizDialog onSaved={(title) => finish(t("done.created", { title }))} onClose={onClose} />;
    case "view":
      return <QuizViewDialog quiz={open.quiz} onDuplicated={(title) => finish(t("done.duplicated", { title }))} onClose={onClose} />;
    case "edit":
      return (
        <LoadedQuizDialog
          quiz={open.quiz}
          onSaved={(title) => {
            // Pregled se poslije čuvanja otvara s novim podacima i novom verzijom.
            queryClient.removeQueries({ queryKey: queryKeys.quizzes.details(open.quiz.id) });
            return finish(t("done.updated", { title }));
          }}
          onClose={onClose}
        />
      );
    case "delete": {
      const { id, title } = open.quiz;
      return (
        <ConfirmDialog
          title={t("delete.title")}
          text={t("delete.text", { title })}
          confirmLabel={t("delete.confirm")}
          isDangerous
          onConfirm={() => deleteQuiz(id)}
          onDone={() => finish(t("done.deleted", { title }))}
          onClose={onClose}
        />
      );
    }
    default:
      return open satisfies never;
  }
}

interface QuizFormProps {
  onSaved: (title: string) => Promise<void>;
  onClose: () => void;
}

/** Forma se otvara tek s podacima sa servera, jer nose verziju; dok je otvorena, ponovno čitanje je ne mijenja. */
function LoadedQuizDialog({ quiz, onSaved, onClose }: QuizFormProps & { quiz: QuizListItem }) {
  const { title: screenTitle } = useScreenTexts(SCREEN.QUIZZES);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.quizzes.form(quiz.id),
    queryFn: () => fetchQuiz(quiz.id),
    gcTime: 0,
    staleTime: Infinity,
  });
  if (data) return <EditQuizDialog quiz={data} onSaved={onSaved} onClose={onClose} />;
  return (
    <Dialog title={quiz.title} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />}
    </Dialog>
  );
}

function CreateQuizDialog({ onSaved, onClose }: QuizFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const quizForm = useQuizForm({ save: createQuiz, onSaved });
  return <QuizFormDialog title={t("button.create")} quizForm={quizForm} onClose={onClose} />;
}

function EditQuizDialog({ quiz, onSaved, onClose }: QuizFormProps & { quiz: QuizDetails }) {
  const quizForm = useQuizForm({
    quiz,
    save: (input) => updateQuiz(quiz.id, { ...input, version: quiz.version }),
    onSaved,
  });
  return <QuizFormDialog title={quiz.title} quizForm={quizForm} quiz={quiz} onClose={onClose} />;
}
