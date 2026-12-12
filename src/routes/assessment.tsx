import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";

import { CareerCard } from "@/components/site/CareerCard";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { assessmentQuestions } from "@/data/assessment";
import type { CareerMatch } from "@/data/types";
import { useAppStore } from "@/lib/app-store";
import { scoreAssessment } from "@/lib/assessment";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/assessment")({
  head: () =>
    pageHead(
      "Career Assessment",
      "Answer eight questions about your interests, subjects, skills and preferences to get career recommendations.",
    ),
  component: AssessmentPage,
});

function AssessmentPage() {
  const { careers, signedIn, assessment, saveAssessment, clearAssessment } = useAppStore();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<CareerMatch[] | null>(null);
  // A saved result (loaded after sign-in) shows until the student retakes it.
  const shown = result ?? assessment;

  const total = assessmentQuestions.length;
  const question = assessmentQuestions[step];

  const restart = () => {
    setAnswers({});
    setStep(0);
    setResult(null);
    clearAssessment();
  };

  const finish = () => {
    const scored = scoreAssessment(assessmentQuestions, answers);
    setResult(scored);
    saveAssessment(scored);
  };

  return (
    <>
      <PageHeader
        eyebrow="Career assessment"
        title="Find careers that match you"
        description="Eight quick questions about your interests, favourite subjects, skills and career preferences. There are no wrong answers."
      />
      <Container className="max-w-3xl">
        {shown ? (
          <Results result={shown} onRestart={restart} signedIn={signedIn} careers={careers} />
        ) : question ? (
          <div className="rounded-3xl border bg-card p-6 shadow-card sm:p-9">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-violet">{question.section}</span>
              <span className="text-muted-foreground">
                Question {step + 1} of {total}
              </span>
            </div>
            <Progress value={(step / total) * 100} className="mt-3" aria-label="Assessment progress" />
            <h2 id="question-prompt" className="mt-7 text-2xl font-semibold">
              {question.prompt}
            </h2>
            <div role="radiogroup" aria-labelledby="question-prompt" className="mt-6 grid gap-3">
              {question.options.map((option) => {
                const selected = answers[question.id] === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      selected
                        ? "border-primary bg-secondary text-secondary-foreground"
                        : "hover:border-violet/50 hover:bg-muted"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? "border-primary" : "border-input"
                      }`}
                    >
                      {selected && <span className="size-2.5 rounded-full bg-primary" />}
                    </span>
                    {option.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex items-center justify-between gap-3">
              <Button variant="ghost" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>
                <ArrowLeft /> Back
              </Button>
              {step < total - 1 ? (
                <Button disabled={!answers[question.id]} onClick={() => setStep((value) => value + 1)}>
                  Next <ArrowRight />
                </Button>
              ) : (
                <Button disabled={!answers[question.id]} onClick={finish}>
                  See my results
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </Container>
    </>
  );
}

function Results({
  result,
  onRestart,
  signedIn,
  careers,
}: {
  result: CareerMatch[];
  onRestart: () => void;
  signedIn: boolean;
  careers: ReturnType<typeof useAppStore>["careers"];
}) {
  const ranked = result.flatMap((match) => {
    const career = careers.find((entry) => entry.id === match.careerId);
    return career ? [{ career, match: match.match }] : [];
  });
  const top = ranked.slice(0, 3);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Your top career matches</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {signedIn
              ? "Saved to your dashboard."
              : "Log in before taking the assessment to save results to your dashboard."}
          </p>
        </div>
        <Button variant="outline" onClick={onRestart}>
          <RotateCcw /> Retake assessment
        </Button>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {top.map(({ career, match }) => (
          <CareerCard key={career.id} career={career} match={match} />
        ))}
      </div>

      <section className="mt-10 rounded-2xl border bg-card p-6 shadow-card">
        <h3 className="text-lg font-semibold">How every career scored</h3>
        <ul className="mt-5 grid gap-4">
          {ranked.map(({ career, match }) => (
            <li key={career.id}>
              <div className="flex items-center justify-between text-sm">
                <Link
                  to="/careers/$careerId"
                  params={{ careerId: career.id }}
                  className="font-medium hover:text-violet hover:underline"
                >
                  {career.title}
                </Link>
                <span className="font-semibold">{match}%</span>
              </div>
              <Progress value={match} className="mt-2" aria-label={`${career.title} match`} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/courses">Find courses</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={signedIn ? "/dashboard" : "/auth"}>{signedIn ? "Go to dashboard" : "Log in to save"}</Link>
        </Button>
      </div>
    </div>
  );
}
