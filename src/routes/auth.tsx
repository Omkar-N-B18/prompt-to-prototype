import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAppStore } from "@/lib/app-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Login", "Log in to your CareerConnect student dashboard."),
  component: LoginPage,
});

function LoginPage() {
  const { signIn, signedIn } = useAppStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim() || (mode === "login" && !password)) {
      setError(mode === "login" ? "Enter your email and password." : "Enter your email.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) setError("Could not send the email. Please try again in a minute.");
        else setNotice("If an account exists for this email, a reset link is on its way.");
        return;
      }
      const result = await signIn(email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Logged in");
      await navigate({ to: "/dashboard" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-14 sm:py-20">
      <div className="rounded-3xl border bg-card p-7 shadow-card sm:p-9">
        <Logo />
        {signedIn ? (
          <>
            <h1 className="mt-6 text-2xl font-semibold">You are logged in</h1>
            <Button asChild size="lg" className="mt-6 w-full">
              <Link to="/dashboard">Go to dashboard</Link>
            </Button>
          </>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-semibold">
              {mode === "login" ? "Student login" : "Reset your password"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "login"
                ? "Welcome back. Log in to see your dashboard."
                : "Enter your email and we will send you a link to set a new password."}
            </p>

            <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              {mode === "login" && (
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
              )}
              {error && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="text-sm font-medium text-success">
                  {notice}
                </p>
              )}
              <Button type="submit" size="lg" disabled={busy}>
                {mode === "login" ? "Login" : "Send reset link"}
              </Button>
            </form>

            <button
              type="button"
              className="mt-4 text-sm font-semibold text-violet hover:underline"
              onClick={() => {
                setMode(mode === "login" ? "forgot" : "login");
                setError("");
                setNotice("");
              }}
            >
              {mode === "login" ? "Forgot your password?" : "Back to login"}
            </button>

            <p className="mt-6 text-sm text-muted-foreground">
              New here?{" "}
              <Link to="/register" className="font-semibold text-violet hover:underline">
                Create an account
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
