import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Career } from "@/data/types";

import { CareerIcon } from "./CareerIcon";

export function CareerCard({ career, match }: { career: Career; match?: number }) {
  return (
    <Link
      to="/careers/$careerId"
      params={{ careerId: career.id }}
      className="group flex h-full flex-col rounded-2xl border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-violet/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <CareerIcon name={career.icon} className="size-6" />
        </span>
        {match !== undefined ? (
          <Badge>{match}% match</Badge>
        ) : (
          <Badge variant="secondary">{career.category}</Badge>
        )}
      </div>
      <h3 className="mt-5 text-lg font-semibold">{career.title}</h3>
      <p className="mt-2 flex-1 text-sm text-muted-foreground">{career.summary}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {career.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            {skill}
          </span>
        ))}
      </div>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-violet">
        View roadmap
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
