import type { AssessmentQuestion, CareerMatch } from "@/data/types";

/**
 * Scores a finished questionnaire. Each chosen option adds its weights to the
 * careers it points at; "match" is the share of the best score a career could
 * have reached, so careers with fewer matching questions are not penalised.
 */
export function scoreAssessment(
  questions: AssessmentQuestion[],
  answers: Record<string, string>,
): CareerMatch[] {
  const scores = new Map<string, number>();
  const best = new Map<string, number>();

  for (const question of questions) {
    const bestHere = new Map<string, number>();
    for (const option of question.options) {
      for (const [careerId, weight] of Object.entries(option.weights)) {
        bestHere.set(careerId, Math.max(bestHere.get(careerId) ?? 0, weight));
      }
    }
    for (const [careerId, weight] of bestHere) {
      best.set(careerId, (best.get(careerId) ?? 0) + weight);
      if (!scores.has(careerId)) scores.set(careerId, 0);
    }

    const chosen = question.options.find((option) => option.id === answers[question.id]);
    if (!chosen) continue;
    for (const [careerId, weight] of Object.entries(chosen.weights)) {
      scores.set(careerId, (scores.get(careerId) ?? 0) + weight);
    }
  }

  return [...scores.entries()]
    .map(([careerId, score]) => {
      const max = best.get(careerId) ?? 0;
      return { careerId, score, match: max > 0 ? Math.round((score / max) * 100) : 0 };
    })
    .sort((a, b) => b.match - a.match || b.score - a.score);
}
