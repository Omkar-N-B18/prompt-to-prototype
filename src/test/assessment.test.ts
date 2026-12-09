import { describe, expect, it } from "vitest";

import { assessmentQuestions } from "@/data/assessment";
import { scoreAssessment } from "@/lib/assessment";

describe("career assessment scoring", () => {
  it("recommends Data Scientist first for data-leaning answers", () => {
    const answers = { q1: "b", q2: "a", q3: "a", q4: "a", q5: "b", q6: "b", q7: "d", q8: "b" };

    const result = scoreAssessment(assessmentQuestions, answers);

    expect(result[0]?.careerId).toBe("data-scientist");
    expect(result[0]?.score).toBe(22);
    expect(result.find((m) => m.careerId === "ai-ml-engineer")?.score).toBe(15);
  });

  it("gives a 100% match when every answer points at one career", () => {
    const answers = { q1: "f", q2: "d", q3: "e", q4: "f", q5: "f", q6: "f", q7: "a", q8: "e" };

    const result = scoreAssessment(assessmentQuestions, answers);

    expect(result[0]).toMatchObject({ careerId: "government-jobs", match: 100 });
  });

  it("scores every career at zero when nothing is answered", () => {
    const result = scoreAssessment(assessmentQuestions, {});

    expect(result).toHaveLength(8);
    expect(result.every((m) => m.score === 0 && m.match === 0)).toBe(true);
  });
});
