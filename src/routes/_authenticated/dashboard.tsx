import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, BookOpen, Building2, CalendarDays, GraduationCap, Mail, Sparkles, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

import { CareerIcon } from "@/components/site/CareerIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DEPARTMENT_CAREERS } from "@/data/options";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () =>
    pageHead("Student Dashboard", "Your profile, career recommendations, courses, internships and learning progress."),
  component: DashboardPage,
});

function Panel({ title, icon, action, children, className = "" }: { title: string; icon: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border bg-card p-6 shadow-card ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">{icon}</span>
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function DashboardPage() {
  const { currentStudent, studentLoading, careers, courses, opportunities, assessment, progress, recentCourseIds, advance } =
    useAppStore();

  if (!currentStudent) {
    return (
      <p className="px-4 py-24 text-center text-muted-foreground" role="status">
        {studentLoading ? "Loading your dashboard…" : "We could not find your student profile. Please log out and register again."}
      </p>
    );
  }

  const student = currentStudent;
  const initials = student.name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("");

  const picks = assessment
    ? assessment.slice(0, 3).map((match) => ({ id: match.careerId, match: match.match as number | null }))
    : (DEPARTMENT_CAREERS[student.department] ?? []).map((id) => ({ id, match: null as number | null }));
  const recommendations = picks.flatMap((pick) => {
    const career = careers.find((entry) => entry.id === pick.id);
    return career ? [{ career, match: pick.match }] : [];
  });

  const recent = recentCourseIds.flatMap((id) => {
    const course = courses.find((entry) => entry.id === id);
    return course ? [course] : [];
  });
  const learning = Object.entries(progress).flatMap(([id, percent]) => {
    const course = courses.find((entry) => entry.id === id);
    return course ? [{ course, percent }] : [];
  });
  const average = learning.length
    ? Math.round(learning.reduce((sum, item) => sum + item.percent, 0) / learning.length)
    : 0;
  const internships = opportunities.filter((item) => item.type === "Internship").slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="bg-hero rounded-3xl p-6 text-primary-foreground sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-lavender font-display text-xl font-semibold text-navy">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-lavender">Student dashboard</p>
            <h1 className="truncate text-2xl font-semibold sm:text-3xl">Hello, {student.name || "student"}</h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-primary-foreground/80">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{student.email}</span>
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center sm:w-80">
            {[
              { label: "Courses", value: String(learning.length) },
              { label: "Avg. progress", value: `${average}%` },
              { label: "Matches", value: String(recommendations.length) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-primary-foreground/10 px-2 py-3">
                <p className="font-display text-xl font-semibold">{stat.value}</p>
                <p className="text-xs text-primary-foreground/75">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Academic information" icon={<GraduationCap className="size-5" aria-hidden="true" />}>
          <dl className="grid gap-4 text-sm">
            {[
              { icon: Building2, label: "College", value: student.college },
              { icon: BookOpen, label: "Department", value: student.department },
              { icon: CalendarDays, label: "Year of study", value: student.year },
              { icon: TrendingUp, label: "CGPA", value: student.cgpa > 0 ? `${student.cgpa.toFixed(1)} / 10` : "Not added yet" },
            ].map((row) => (
              <div key={row.label} className="flex items-start gap-3">
                <row.icon className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{row.label}</dt>
                  <dd className="font-medium">{row.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          title="Career recommendations"
          icon={<Sparkles className="size-5" aria-hidden="true" />}
          className="lg:col-span-2"
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/assessment">{assessment ? "Retake assessment" : "Take assessment"}</Link>
            </Button>
          }
        >
          <p className="text-sm text-muted-foreground">
            {assessment
              ? "Based on your career assessment answers."
              : "Suggested from your department. Take the assessment for personal matches."}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {recommendations.map(({ career, match }) => (
              <Link
                key={career.id}
                to="/careers/$careerId"
                params={{ careerId: career.id }}
                className="group rounded-xl border p-4 transition-colors hover:border-violet/50 hover:bg-secondary/50"
              >
                <div className="flex items-center justify-between">
                  <CareerIcon name={career.icon} className="size-6 text-primary" />
                  {match !== null && <Badge>{match}% match</Badge>}
                </div>
                <p className="mt-3 font-semibold">{career.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{career.salary}</p>
              </Link>
            ))}
          </div>
          {recommendations.length === 0 && (
            <p className="text-sm text-muted-foreground">Take the assessment to get your first recommendations.</p>
          )}
        </Panel>

        <Panel
          title="Learning progress"
          icon={<TrendingUp className="size-5" aria-hidden="true" />}
          className="lg:col-span-2"
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/courses">Add courses</Link>
            </Button>
          }
        >
          {learning.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              You have not added any courses yet. Choose “Add to my learning” on a course to track it here.
            </p>
          ) : (
            <ul className="grid gap-5">
              {learning.map(({ course, percent }) => (
                <li key={course.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{course.title}</p>
                      <p className="text-xs text-muted-foreground">{course.provider}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{percent}%</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={percent >= 100}
                        aria-label={`Add 10% progress to ${course.title}`}
                        onClick={() => advance(course.id)}
                      >
                        {percent >= 100 ? "Completed" : "+10%"}
                      </Button>
                    </div>
                  </div>
                  <Progress value={percent} className="mt-2" aria-label={`${course.title} progress`} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Internship notifications"
          icon={<Bell className="size-5" aria-hidden="true" />}
          action={
            <Link to="/internships" className="text-sm font-semibold text-violet hover:underline">
              View all
            </Link>
          }
        >
          <ul className="grid gap-4">
            {internships.map((item) => (
              <li key={item.id} className="border-l-2 border-lavender pl-3">
                <p className="text-sm font-medium">{item.organisation}</p>
                <p className="text-xs text-muted-foreground">{item.role}</p>
                <p className="mt-1 text-xs font-medium text-violet">{item.window}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Recently viewed courses"
          icon={<BookOpen className="size-5" aria-hidden="true" />}
          className="lg:col-span-3"
        >
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Courses you open will appear here.{" "}
              <Link to="/courses" className="font-semibold text-violet hover:underline">
                Browse courses
              </Link>
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((course) => (
                <li key={course.id}>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-full items-center justify-between gap-3 rounded-xl border p-4 transition-colors hover:border-violet/50 hover:bg-secondary/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{course.title}</span>
                      <span className="block text-xs text-muted-foreground">
                        {course.category} · {course.provider}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-violet" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
