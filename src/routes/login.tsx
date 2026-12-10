import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Login", "Log in to your CareerConnect student dashboard."),
  component: LoginPage,
});

function LoginPage() {
  const { signIn, signInDemoStudent, signInAdmin } = useAppStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (!signIn(email)) {
      setError("No account found with this email. Register first, or use the sample student below.");
      return;
    }
    toast.success("Logged in");
    void navigate({ to: "/dashboard" });
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-14 sm:py-20">
      <div className="rounded-3xl border bg-card p-7 shadow-card sm:p-9">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold">Student login</h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome back. Log in to see your dashboard.</p>

        <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="aarav.sharma@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg">
            Login
          </Button>
        </form>

        <div className="mt-6 rounded-2xl bg-secondary/70 p-4">
          <p className="text-sm font-semibold">Try the prototype</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Passwords are not checked yet. Real accounts come with the database step.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                if (signInDemoStudent()) void navigate({ to: "/dashboard" });
              }}
            >
              Continue as sample student
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                signInAdmin();
                void navigate({ to: "/admin" });
              }}
            >
              Continue as admin
            </Button>
          </div>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/register" className="font-semibold text-violet hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
