import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, Briefcase, Users } from "lucide-react";

import { CrudPanel, type CrudField } from "@/components/admin/CrudPanel";
import { CAREER_ICON_KEYS } from "@/components/site/CareerIcon";
import { SignInPrompt } from "@/components/site/SignInPrompt";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CAREER_CATEGORIES, COURSE_CATEGORIES, COURSE_LEVELS, DEPARTMENTS, YEARS } from "@/data/options";
import type { Career, Course, CourseCategory, Student } from "@/data/types";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [...pageHead("Admin Dashboard", "Manage students, careers and courses.").meta, { name: "robots", content: "noindex" }],
  }),
  component: AdminPage,
});

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const STUDENT_FIELDS: CrudField<Student>[] = [
  { id: "name", label: "Student name", kind: "text", required: true, get: (s) => s.name, set: (s, v) => ({ ...s, name: v }) },
  { id: "email", label: "Email", kind: "email", required: true, get: (s) => s.email, set: (s, v) => ({ ...s, email: v.toLowerCase() }) },
  { id: "college", label: "College name", kind: "text", required: true, get: (s) => s.college, set: (s, v) => ({ ...s, college: v }) },
  { id: "department", label: "Department", kind: "select", options: DEPARTMENTS, get: (s) => s.department, set: (s, v) => ({ ...s, department: v }) },
  { id: "year", label: "Year of study", kind: "select", options: YEARS, get: (s) => s.year, set: (s, v) => ({ ...s, year: v }) },
  { id: "cgpa", label: "CGPA (out of 10)", kind: "number", get: (s) => (s.cgpa > 0 ? String(s.cgpa) : ""), set: (s, v) => ({ ...s, cgpa: Math.min(10, Math.max(0, Number(v) || 0)) }) },
];

const CAREER_FIELDS: CrudField<Career>[] = [
  { id: "title", label: "Career title", kind: "text", required: true, get: (c) => c.title, set: (c, v) => ({ ...c, title: v }) },
  { id: "category", label: "Category", kind: "select", options: CAREER_CATEGORIES, get: (c) => c.category, set: (c, v) => ({ ...c, category: v }) },
  { id: "icon", label: "Icon", kind: "select", options: CAREER_ICON_KEYS, get: (c) => c.icon, set: (c, v) => ({ ...c, icon: v }) },
  { id: "summary", label: "Summary", kind: "textarea", required: true, get: (c) => c.summary, set: (c, v) => ({ ...c, summary: v }) },
  { id: "salary", label: "Typical starting pay", kind: "text", get: (c) => c.salary, set: (c, v) => ({ ...c, salary: v }) },
  { id: "qualifications", label: "Qualifications", kind: "textarea", hint: "One per line.", get: (c) => c.qualifications.join("\n"), set: (c, v) => ({ ...c, qualifications: lines(v) }) },
  { id: "skills", label: "Required skills", kind: "textarea", hint: "One per line.", get: (c) => c.skills.join("\n"), set: (c, v) => ({ ...c, skills: lines(v) }) },
  { id: "opportunities", label: "Career opportunities", kind: "textarea", hint: "One per line.", get: (c) => c.opportunities.join("\n"), set: (c, v) => ({ ...c, opportunities: lines(v) }) },
  {
    id: "roadmap",
    label: "Learning roadmap",
    kind: "textarea",
    hint: "One step per line, written as: Title | When | Details",
    get: (c) => c.roadmap.map((step) => `${step.title} | ${step.duration} | ${step.detail}`).join("\n"),
    set: (c, v) => ({
      ...c,
      roadmap: lines(v).map((line) => {
        const parts = line.split("|").map((part) => part.trim());
        return { title: parts[0] ?? "", duration: parts[1] ?? "", detail: parts.slice(2).join(" | ") };
      }),
    }),
  },
];

const COURSE_FIELDS: CrudField<Course>[] = [
  { id: "title", label: "Course title", kind: "text", required: true, get: (c) => c.title, set: (c, v) => ({ ...c, title: v }) },
  { id: "provider", label: "Provider", kind: "text", required: true, get: (c) => c.provider, set: (c, v) => ({ ...c, provider: v }) },
  { id: "category", label: "Subject", kind: "select", options: COURSE_CATEGORIES, get: (c) => c.category, set: (c, v) => ({ ...c, category: COURSE_CATEGORIES.find((name) => name === v) ?? c.category }) },
  { id: "level", label: "Level", kind: "select", options: COURSE_LEVELS, get: (c) => c.level, set: (c, v) => ({ ...c, level: v }) },
  { id: "duration", label: "Duration", kind: "text", get: (c) => c.duration, set: (c, v) => ({ ...c, duration: v }) },
  { id: "certificate", label: "Certificate available", kind: "select", options: ["Yes", "No"], get: (c) => (c.certificate ? "Yes" : "No"), set: (c, v) => ({ ...c, certificate: v === "Yes" }) },
  { id: "description", label: "Description", kind: "textarea", required: true, get: (c) => c.description, set: (c, v) => ({ ...c, description: v }) },
  { id: "url", label: "Course link", kind: "text", required: true, hint: "Full web address, starting with https://", get: (c) => c.url, set: (c, v) => ({ ...c, url: v }) },
];

const DEFAULT_CATEGORY: CourseCategory = "Programming";

function AdminPage() {
  const store = useAppStore();
  const navigate = useNavigate();

  if (!store.isAdmin) {
    return (
      <SignInPrompt
        title="Admin dashboard"
        description="This area is for administrators. In this prototype you can enter with one click; real admin accounts come with the database step."
      >
        <Button onClick={() => store.signInAdmin()}>Continue as admin</Button>
        <Button variant="outline" onClick={() => void navigate({ to: "/" })}>
          Back to home
        </Button>
      </SignInPrompt>
    );
  }

  const stats = [
    { label: "Students", value: store.students.length, icon: Users },
    { label: "Careers", value: store.careers.length, icon: Briefcase },
    { label: "Courses", value: store.courses.length, icon: BookOpen },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-violet">Administration</p>
      <h1 className="mt-2 text-3xl font-semibold">Admin dashboard</h1>
      <p className="mt-2 text-muted-foreground">Manage student information, career details and course information.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
              <stat.icon className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-2xl font-semibold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="students" className="mt-8">
        <TabsList className="bg-secondary">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="careers">Careers</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="mt-5">
          <CrudPanel<Student>
            noun="student"
            items={store.students}
            fields={STUDENT_FIELDS}
            columns={[
              { header: "Name", cell: (s) => <span className="font-medium">{s.name}</span> },
              { header: "Email", cell: (s) => s.email },
              { header: "College", cell: (s) => s.college },
              { header: "Department", cell: (s) => s.department },
              { header: "Year", cell: (s) => s.year },
              { header: "CGPA", cell: (s) => (s.cgpa > 0 ? s.cgpa.toFixed(1) : "—") },
            ]}
            create={() => ({ id: `s-${Date.now()}`, name: "", email: "", college: "", department: DEPARTMENTS[0], year: YEARS[2], cgpa: 0 })}
            nameOf={(s) => s.name}
            searchText={(s) => `${s.name} ${s.email} ${s.college} ${s.department}`}
            onSave={store.saveStudent}
            onDelete={store.deleteStudent}
          />
        </TabsContent>

        <TabsContent value="careers" className="mt-5">
          <CrudPanel<Career>
            noun="career"
            items={store.careers}
            fields={CAREER_FIELDS}
            columns={[
              { header: "Career", cell: (c) => <span className="font-medium">{c.title}</span> },
              { header: "Category", cell: (c) => <Badge variant="secondary">{c.category}</Badge> },
              { header: "Starting pay", cell: (c) => c.salary },
              { header: "Skills", cell: (c) => c.skills.length },
              { header: "Roadmap steps", cell: (c) => c.roadmap.length },
            ]}
            create={() => ({ id: `career-${Date.now()}`, title: "", icon: "code", category: CAREER_CATEGORIES[0], summary: "", salary: "", qualifications: [], skills: [], opportunities: [], roadmap: [], courseCategories: [] })}
            nameOf={(c) => c.title}
            searchText={(c) => `${c.title} ${c.category}`}
            onSave={store.saveCareer}
            onDelete={store.deleteCareer}
          />
        </TabsContent>

        <TabsContent value="courses" className="mt-5">
          <CrudPanel<Course>
            noun="course"
            items={store.courses}
            fields={COURSE_FIELDS}
            columns={[
              { header: "Course", cell: (c) => <span className="font-medium">{c.title}</span> },
              { header: "Provider", cell: (c) => c.provider },
              { header: "Subject", cell: (c) => <Badge variant="secondary">{c.category}</Badge> },
              { header: "Level", cell: (c) => c.level },
              { header: "Certificate", cell: (c) => (c.certificate ? "Yes" : "No") },
            ]}
            create={() => ({ id: `course-${Date.now()}`, title: "", provider: "", category: DEFAULT_CATEGORY, level: COURSE_LEVELS[0], duration: "", certificate: false, description: "", url: "" })}
            nameOf={(c) => c.title}
            searchText={(c) => `${c.title} ${c.provider} ${c.category}`}
            onSave={store.saveCourse}
            onDelete={store.deleteCourse}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
