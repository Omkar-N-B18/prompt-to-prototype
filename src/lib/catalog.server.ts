import { createClient } from "@supabase/supabase-js";

import type { Career, Course, CourseCategory, RoadmapStep } from "@/data/types";
import type { Database, Json } from "@/integrations/supabase/types";

const COURSE_CATEGORY_NAMES: readonly CourseCategory[] = [
  "Programming",
  "AI",
  "Web Development",
  "Data Science",
  "Cybersecurity",
];

function toCategory(value: string): CourseCategory {
  return COURSE_CATEGORY_NAMES.find((name) => name === value) ?? "Programming";
}

function toRoadmap(value: Json): RoadmapStep[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((step) => {
    if (!step || typeof step !== "object" || Array.isArray(step)) return [];
    const text = (key: string) => {
      const field = step[key];
      return typeof field === "string" ? field : "";
    };
    return [{ title: text("title"), duration: text("duration"), detail: text("detail") }];
  });
}

/** Careers and courses are public, so this reads them without a signed-in user. */
export async function fetchCatalog(): Promise<{ careers: Career[]; courses: Course[] }> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");

  const client = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const [careers, courses] = await Promise.all([
    client.from("careers").select("*").order("sort_order").order("title"),
    client.from("courses").select("*").order("sort_order").order("title"),
  ]);
  if (careers.error) throw new Error(careers.error.message);
  if (courses.error) throw new Error(courses.error.message);

  return {
    careers: careers.data.map((row) => ({
      id: row.id,
      title: row.title,
      icon: row.icon,
      category: row.category,
      summary: row.summary,
      salary: row.salary,
      qualifications: row.qualifications,
      skills: row.skills,
      opportunities: row.opportunities,
      roadmap: toRoadmap(row.roadmap),
      courseCategories: row.course_categories.map(toCategory),
    })),
    courses: courses.data.map((row) => ({
      id: row.id,
      title: row.title,
      provider: row.provider,
      category: toCategory(row.category),
      level: row.level,
      duration: row.duration,
      certificate: row.certificate,
      description: row.description,
      url: row.url,
    })),
  };
}
