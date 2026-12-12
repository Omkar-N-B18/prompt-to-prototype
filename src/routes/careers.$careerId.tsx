import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Briefcase, CheckCircle2, GraduationCap, Wallet, Wrench } from "lucide-react";

import { CareerIcon } from "@/components/site/CareerIcon";
import { CourseCard } from "@/components/site/CourseCard";
import { Container } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";
import { catalogQueryOptions } from "@/lib/catalog.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/careers/$careerId")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.fetchQuery(catalogQueryOptions);
    const career = catalog.careers.find((entry) => entry.id === params.careerId);
    if (!career) throw notFound();
    return { title: career.title, summary: career.summary };
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(`${loaderData.title} career guide`, loaderData.summary)
      : { meta: [{ title: "Career guide | CareerConnect" }, { name: "robots", content: "noindex" }] },
  component: CareerDetailPage,
  notFoundComponent: CareerMissing,
  errorComponent: () => (
    <p className="px-4 py-24 text-center text-muted-foreground">
      This career could not be loaded. Please refresh the page.
    </p>
  ),
});

function CareerDetailPage() {
  const { careerId } = Route.useParams();
  const { careers, courses } = useAppStore();
  const career = careers.find((entry) => entry.id === careerId);

  if (!career) return <CareerMissing />;

  const related = courses
    .filter((course) => career.courseCategories.includes(course.category))
    .slice(0, 3);

  return (
    <>
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <Link
            to="/careers"
            className="inline-flex items-center gap-1.5 text-sm text-lavender hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> All careers
          </Link>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-lavender text-navy">
              <CareerIcon name={career.icon} className="size-8" />
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-lavender">
                {career.category}
              </p>
              <h1 className="text-3xl font-semibold sm:text-4xl">{career.title}</h1>
            </div>
          </div>
          <p className="mt-5 max-w-2xl text-primary-foreground/80">{career.summary}</p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-sm">
            <Wallet className="size-4 text-lavender" aria-hidden="true" />
            Typical starting pay in India (approximate): <strong>{career.salary}</strong>
          </p>
        </div>
      </section>

      <Container>
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border bg-card p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <GraduationCap className="size-5 text-violet" aria-hidden="true" /> Qualifications
            </h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {career.qualifications.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border bg-card p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Wrench className="size-5 text-violet" aria-hidden="true" /> Required skills
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {career.skills.map((skill) => (
                <li key={skill} className="rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">
                  {skill}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border bg-card p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Briefcase className="size-5 text-violet" aria-hidden="true" /> Career opportunities
            </h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {career.opportunities.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Learning roadmap</h2>
          {career.roadmap.length === 0 ? (
            <p className="mt-4 text-muted-foreground">A roadmap for this career has not been added yet.</p>
          ) : (
            <ol className="mt-6 grid gap-0">
              {career.roadmap.map((step, index) => (
                <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0">
                  {index < career.roadmap.length - 1 && (
                    <span className="absolute left-5 top-10 h-full w-px -translate-x-1/2 bg-border" aria-hidden="true" />
                  )}
                  <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <div className="flex-1 rounded-2xl border bg-card p-5 shadow-card">
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet">{step.duration}</p>
                    <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {related.length > 0 && (
          <section className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-2xl font-semibold">Courses to get started</h2>
              <Link to="/courses" className="text-sm font-semibold text-violet hover:underline">
                All courses
              </Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {related.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}

function CareerMissing() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Career not found</h1>
      <p className="mt-3 text-muted-foreground">This career may have been removed.</p>
      <Button asChild className="mt-6">
        <Link to="/careers">Back to all careers</Link>
      </Button>
    </div>
  );
}
