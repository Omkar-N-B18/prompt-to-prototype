import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEPARTMENTS, YEARS } from "@/data/options";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead("Register", "Create your CareerConnect student profile to save recommendations and track courses."),
  component: RegisterPage,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SELECT =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring";

function RegisterPage() {
  const { register } = useAppStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    department: "",
    year: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!form.name.trim()) found["name"] = "Enter your name.";
    if (!EMAIL.test(form.email.trim())) found["email"] = "Enter a valid email address.";
    if (form.password.length < 8) found["password"] = "Use at least 8 characters.";
    if (!form.college.trim()) found["college"] = "Enter your school or college name.";
    if (!form.department) found["department"] = "Choose your department.";
    if (!form.year) found["year"] = "Choose your year of study.";

    if (Object.keys(found).length === 0) {
      setBusy(true);
      const result = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        college: form.college.trim(),
        department: form.department,
        year: form.year,
      });
      setBusy(false);
      if (result.ok) {
        if (result.needsConfirmation) {
          setSentTo(form.email.trim());
          return;
        }
        toast.success("Account created");
        await navigate({ to: "/dashboard" });
        return;
      }
      found["email"] = result.error;
    }
    setErrors(found);
  };

  const fieldError = (key: string) =>
    errors[key] ? (
      <p role="alert" className="text-xs font-medium text-destructive">
        {errors[key]}
      </p>
    ) : null;

  if (sentTo) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-14 sm:py-20">
        <div className="rounded-3xl border bg-card p-7 shadow-card sm:p-9">
          <Logo />
          <h1 className="mt-6 text-2xl font-semibold">Check your email</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            We sent a confirmation link to <strong className="text-foreground">{sentTo}</strong>. Open
            it to finish creating your account, then log in.
          </p>
          <Button asChild className="mt-6">
            <Link to="/auth">Go to login</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-14 sm:py-20">
      <div className="rounded-3xl border bg-card p-7 shadow-card sm:p-9">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold">Student registration</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us a little about your studies so we can suggest the right careers.
        </p>

        <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="reg-name">Student name</Label>
            <Input id="reg-name" autoComplete="name" value={form.name} onChange={(e) => set("name")(e.target.value)} />
            {fieldError("name")}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="reg-email">Email</Label>
            <Input id="reg-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email")(e.target.value)} />
            {fieldError("email")}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="reg-password">Password</Label>
            <Input id="reg-password" type="password" autoComplete="new-password" value={form.password} onChange={(e) => set("password")(e.target.value)} />
            {fieldError("password")}
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="reg-college">College name</Label>
            <Input id="reg-college" autoComplete="organization" value={form.college} onChange={(e) => set("college")(e.target.value)} />
            {fieldError("college")}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="reg-department">Department</Label>
            <select id="reg-department" className={SELECT} value={form.department} onChange={(e) => set("department")(e.target.value)}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
            {fieldError("department")}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="reg-year">Year of study</Label>
            <select id="reg-year" className={SELECT} value={form.year} onChange={(e) => set("year")(e.target.value)}>
              <option value="">Select year</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            {fieldError("year")}
          </div>
          <Button type="submit" size="lg" className="sm:col-span-2" disabled={busy}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          Already registered?{" "}
          <Link to="/auth" className="font-semibold text-violet hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
