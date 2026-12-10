import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, Clock, ExternalLink, MapPin, Wallet } from "lucide-react";

import { Container, PageHeader } from "@/components/site/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/internships")({
  validateSearch: (search: Record<string, unknown>): { type?: string } => {
    const type = search["type"];
    return type === "Internship" || type === "Job" ? { type } : {};
  },
  head: () =>
    pageHead(
      "Internship and Job Portal",
      "Internship and entry-level job opportunities with eligibility, required skills and application links.",
    ),
  component: InternshipsPage,
});

const CHIP = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";
const CHIP_ON = "border-primary bg-primary text-primary-foreground";
const CHIP_OFF = "bg-card text-muted-foreground hover:bg-secondary hover:text-secondary-foreground";

function InternshipsPage() {
  const { opportunities } = useAppStore();
  const { type } = Route.useSearch();
  const visible = type ? opportunities.filter((item) => item.type === type) : opportunities;

  return (
    <>
      <PageHeader
        eyebrow="Internship and job portal"
        title="Get real experience"
        description="Programmes and employers that welcome students and fresh graduates. Each link opens the official page, where you can confirm current dates and apply."
      />
      <Container>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          <Link to="/internships" search={{}} className={`${CHIP} ${type ? CHIP_OFF : CHIP_ON}`}>
            All
          </Link>
          <Link to="/internships" search={{ type: "Internship" }} className={`${CHIP} ${type === "Internship" ? CHIP_ON : CHIP_OFF}`}>
            Internships
          </Link>
          <Link to="/internships" search={{ type: "Job" }} className={`${CHIP} ${type === "Job" ? CHIP_ON : CHIP_OFF}`}>
            Jobs
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {visible.map((item) => (
            <article key={item.id} className="flex flex-col rounded-2xl border bg-card p-6 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{item.role}</h2>
                  <p className="text-sm font-medium text-violet">{item.organisation}</p>
                </div>
                <Badge variant={item.type === "Job" ? "default" : "secondary"} className="shrink-0">
                  {item.type}
                </Badge>
              </div>
              <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0" aria-hidden="true" /> {item.mode}</li>
                <li className="flex items-center gap-2"><Clock className="size-4 shrink-0" aria-hidden="true" /> {item.duration}</li>
                <li className="flex items-center gap-2"><Wallet className="size-4 shrink-0" aria-hidden="true" /> {item.pay}</li>
                <li className="flex items-center gap-2"><CalendarClock className="size-4 shrink-0" aria-hidden="true" /> {item.window}</li>
              </ul>
              <div className="mt-4 text-sm">
                <p className="font-semibold">Eligibility</p>
                <p className="mt-1 text-muted-foreground">{item.eligibility}</p>
              </div>
              <div className="mt-4 flex-1 text-sm">
                <p className="font-semibold">Skills required</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {item.skills.map((skill) => (
                    <li key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild className="mt-5 self-start">
                <a href={item.url} target="_blank" rel="noreferrer">
                  Apply on official site <ExternalLink />
                </a>
              </Button>
            </article>
          ))}
        </div>
      </Container>
    </>
  );
}
