import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, Compass, GraduationCap, Sparkles } from "lucide-react";

import heroImage from "@/assets/hero-students.webp.asset.json";
import { CareerCard } from "@/components/site/CareerCard";
import { Container } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Career Guidance and Student Information Portal",
      "Explore careers, take a career assessment, and find courses, internships and higher education options in one place.",
    ),
  component: Index,
});

const STEPS = [
  {
    icon: ClipboardCheck,
    title: "Take the assessment",
    text: "Answer eight short questions about your interests, subjects, skills and preferences.",
    to: "/assessment",
    cta: "Start assessment",
  },
  {
    icon: Compass,
    title: "Explore your matches",
    text: "See qualifications, skills, opportunities and a step-by-step roadmap for each career.",
    to: "/careers",
    cta: "Browse careers",
  },
  {
    icon: GraduationCap,
    title: "Start learning",
    text: "Pick courses, track your progress and apply for internships from your dashboard.",
    to: "/courses",
    cta: "Find courses",
  },
] as const;

function Index() {
  const { careers, courses, opportunities, currentStudent } = useAppStore();

  return (
    <>
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3.5 py-1.5 text-sm font-medium text-lavender">
              <Sparkles className="size-4" aria-hidden="true" /> For school and college students
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl">
              Find the career that fits you, and the steps to get there.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-primary-foreground/80">
              CareerConnect brings career guidance, skill assessment, courses, internships and
              higher education information together in one student portal.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/careers">
                  Explore Careers <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/assessment">Take the assessment</Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                { value: careers.length, label: "Career paths" },
                { value: courses.length, label: "Courses" },
                { value: opportunities.length, label: "Openings" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dd className="font-display text-3xl font-semibold">{stat.value}</dd>
                  <dt className="text-sm text-primary-foreground/70">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <img
            src={heroImage.url}
            alt="Students choosing between career paths at a signpost"
            width={1200}
            height={900}
            fetchPriority="high"
            className="w-full rounded-3xl shadow-card"
          />
        </div>
      </section>

      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-violet">
              Popular career categories
            </p>
            <h2 className="mt-2 text-3xl font-semibold">Where do you want to go?</h2>
          </div>
          <Button asChild variant="outline">
            <Link to="/careers">
              View all careers <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {careers.slice(0, 8).map((career) => (
            <CareerCard key={career.id} career={career} />
          ))}
        </div>
      </Container>

      <section className="bg-secondary/60">
        <Container>
          <h2 className="text-3xl font-semibold">How CareerConnect works</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="flex flex-col rounded-2xl border bg-card p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-violet">Step {index + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{step.text}</p>
                <Link
                  to={step.to}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet hover:underline"
                >
                  {step.cta} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container>
        <div className="bg-hero flex flex-col items-start gap-6 rounded-3xl p-8 text-primary-foreground sm:p-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">
              {currentStudent ? `Welcome back, ${currentStudent.name || "student"}` : "Create your student profile"}
            </h2>
            <p className="mt-2 max-w-xl text-primary-foreground/80">
              {currentStudent
                ? "Pick up where you left off on your dashboard."
                : "Save your recommendations, track courses and get internship updates."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {currentStudent ? (
              <Button asChild size="lg" variant="secondary">
                <Link to="/dashboard">Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" variant="secondary">
                  <Link to="/register">Register</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  <Link to="/auth">Login</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
