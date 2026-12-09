import { Link } from "@tanstack/react-router";
import { Award, Check, Clock, ExternalLink, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Course } from "@/data/types";
import { useAppStore } from "@/lib/app-store";

export function CourseCard({ course }: { course: Course }) {
  const { currentStudent, progress, enrol, viewCourse } = useAppStore();
  const enrolled = course.id in progress;

  return (
    <article className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{course.category}</Badge>
        <Badge variant="outline">{course.level}</Badge>
      </div>
      <h3 className="mt-4 text-lg font-semibold">{course.title}</h3>
      <p className="mt-1 text-sm font-medium text-violet">{course.provider}</p>
      <p className="mt-3 flex-1 text-sm text-muted-foreground">{course.description}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5" aria-hidden="true" /> {course.duration}
        </span>
        {course.certificate && (
          <span className="inline-flex items-center gap-1.5">
            <Award className="size-3.5" aria-hidden="true" /> Certificate available
          </span>
        )}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild size="sm">
          <a href={course.url} target="_blank" rel="noreferrer" onClick={() => viewCourse(course.id)}>
            Open course <ExternalLink />
          </a>
        </Button>
        {currentStudent ? (
          <Button
            size="sm"
            variant="outline"
            disabled={enrolled}
            onClick={() => enrol(course.id)}
          >
            {enrolled ? (
              <>
                <Check /> In my learning
              </>
            ) : (
              <>
                <Plus /> Add to my learning
              </>
            )}
          </Button>
        ) : (
          <Button asChild size="sm" variant="outline">
            <Link to="/login">Log in to track</Link>
          </Button>
        )}
      </div>
    </article>
  );
}
