import { createFileRoute } from "@tanstack/react-router";
import { Building2, ClipboardList, Clock, Target, UserCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Container, PageHeader } from "@/components/site/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/higher-education")({
  head: () =>
    pageHead(
      "Higher Education",
      "MTech, MBA, MS, MCA, PhD and PG diploma options: eligibility, entrance exams, institutes and outcomes.",
    ),
  component: HigherEducationPage,
});

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-6 shadow-card">
      <h3 className="flex items-center gap-2 font-semibold">
        <span className="text-violet">{icon}</span> {title}
      </h3>
      <div className="mt-3 text-sm text-muted-foreground">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function HigherEducationPage() {
  const { higherEducation } = useAppStore();
  const first = higherEducation[0];
  if (!first) return null;

  return (
    <>
      <PageHeader
        eyebrow="Higher education"
        title="Plan what comes after your degree"
        description="Compare postgraduate options by eligibility, entrance exams, where to study and where each one leads."
      />
      <Container>
        <Tabs defaultValue={first.id}>
          <TabsList className="h-auto flex-wrap justify-start gap-1 bg-secondary p-1.5">
            {higherEducation.map((option) => (
              <TabsTrigger key={option.id} value={option.id} className="px-4 py-2">
                {option.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {higherEducation.map((option) => (
            <TabsContent key={option.id} value={option.id} className="mt-6">
              <h2 className="text-2xl font-semibold">
                {option.name} <span className="text-muted-foreground">· {option.fullName}</span>
              </h2>
              <p className="mt-3 max-w-3xl text-muted-foreground">{option.overview}</p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
                <Clock className="size-4" aria-hidden="true" /> Duration: {option.duration}
              </p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Block icon={<UserCheck className="size-5" aria-hidden="true" />} title="Eligibility">
                  <List items={option.eligibility} />
                </Block>
                <Block icon={<ClipboardList className="size-5" aria-hidden="true" />} title="Entrance exams">
                  <List items={option.exams} />
                </Block>
                <Block icon={<Building2 className="size-5" aria-hidden="true" />} title="Where to study">
                  <List items={option.institutes} />
                </Block>
                <Block icon={<Target className="size-5" aria-hidden="true" />} title="Where it leads">
                  <List items={option.outcomes} />
                </Block>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </Container>
    </>
  );
}
