import { createFileRoute, Link } from "@tanstack/react-router";

import { CareerCard } from "@/components/site/CareerCard";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/careers/")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const category = search["category"];
    return typeof category === "string" && category ? { category } : {};
  },
  head: () =>
    pageHead(
      "Career Guidance",
      "Qualifications, required skills, opportunities and learning roadmaps for popular careers.",
    ),
  component: CareersPage,
});

const CHIP = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";
const CHIP_ON = "border-primary bg-primary text-primary-foreground";
const CHIP_OFF = "bg-card text-muted-foreground hover:bg-secondary hover:text-secondary-foreground";

function CareersPage() {
  const { careers } = useAppStore();
  const { category } = Route.useSearch();
  const categories = [...new Set(careers.map((career) => career.category))];
  const visible = category ? careers.filter((career) => career.category === category) : careers;

  return (
    <>
      <PageHeader
        eyebrow="Career guidance"
        title="Explore careers and the path to each one"
        description="Open any card to see the qualifications you need, the skills to build, where it can take you and a step-by-step roadmap."
      >
        <Button asChild variant="secondary">
          <Link to="/assessment">Not sure? Take the assessment</Link>
        </Button>
      </PageHeader>
      <Container>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <Link to="/careers" search={{}} className={`${CHIP} ${category ? CHIP_OFF : CHIP_ON}`}>
            All
          </Link>
          {categories.map((name) => (
            <Link
              key={name}
              to="/careers"
              search={{ category: name }}
              className={`${CHIP} ${category === name ? CHIP_ON : CHIP_OFF}`}
            >
              {name}
            </Link>
          ))}
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((career) => (
            <CareerCard key={career.id} career={career} />
          ))}
        </div>
        {visible.length === 0 && (
          <p className="mt-8 text-muted-foreground">No careers in this category yet.</p>
        )}
      </Container>
    </>
  );
}
