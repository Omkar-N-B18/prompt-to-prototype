import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { CourseCard } from "@/components/site/CourseCard";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Input } from "@/components/ui/input";
import { COURSE_CATEGORIES } from "@/data/options";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/courses")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const category = search["category"];
    return typeof category === "string" && category ? { category } : {};
  },
  head: () =>
    pageHead(
      "Courses and Certifications",
      "Courses in programming, AI, web development, data science and cybersecurity, many with certificates.",
    ),
  component: CoursesPage,
});

const CHIP = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";
const CHIP_ON = "border-primary bg-primary text-primary-foreground";
const CHIP_OFF = "bg-card text-muted-foreground hover:bg-secondary hover:text-secondary-foreground";

function CoursesPage() {
  const { courses } = useAppStore();
  const { category } = Route.useSearch();
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const visible = courses.filter(
    (course) =>
      (!category || course.category === category) &&
      (!text || `${course.title} ${course.provider} ${course.description}`.toLowerCase().includes(text)),
  );

  return (
    <>
      <PageHeader
        eyebrow="Courses and certifications"
        title="Learn the skills your career needs"
        description="Hand-picked courses from trusted providers. Add any course to your learning list to track it on your dashboard."
      />
      <Container>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
            <Link to="/courses" search={{}} className={`${CHIP} ${category ? CHIP_OFF : CHIP_ON}`}>
              All
            </Link>
            {COURSE_CATEGORIES.map((name) => (
              <Link
                key={name}
                to="/courses"
                search={{ category: name }}
                className={`${CHIP} ${category === name ? CHIP_ON : CHIP_OFF}`}
              >
                {name}
              </Link>
            ))}
          </div>
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search courses"
              aria-label="Search courses"
              className="pl-9"
            />
          </div>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          {visible.length} {visible.length === 1 ? "course" : "courses"}
        </p>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
        {visible.length === 0 && (
          <p className="mt-6 text-muted-foreground">No courses match. Try another subject or search word.</p>
        )}
      </Container>
    </>
  );
}
