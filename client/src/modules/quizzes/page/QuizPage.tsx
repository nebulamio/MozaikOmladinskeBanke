import { useId } from "react";
import { useParams } from "wouter";
import { PageTitle } from "../../../components/ui/PageTitle";
import { NotFoundPage } from "../../home/NotFoundPage";
import { QuizFill } from "./QuizFill";

/** Javna stranica kviza (`/kviz/:slug`). */
export function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const titleId = useId();
  return (
    <div className="mx-auto w-full max-w-140">
      {/* Drugi kviz na istoj adresi ne nasljeđuje započeto popunjavanje. */}
      <QuizFill
        key={slug}
        slug={slug}
        renderTitle={(title) => <PageTitle id={titleId} title={title} className="text-balance" />}
        notFound={<NotFoundPage />}
      />
    </div>
  );
}
