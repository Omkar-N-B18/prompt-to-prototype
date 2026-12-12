import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [{ title: "Set a new password | CareerConnect" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { signedIn, authReady } = useAppStore();
  const navigate = useNavigate();
  const [fromEmailLink, setFromEmailLink] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setFromEmailLink(true);
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError("Could not change the password. Open the link from your email again.");
      return;
    }
    toast.success("Password changed");
    await navigate({ to: "/dashboard" });
  };

  const canReset = signedIn || (fromEmailLink && !authReady);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-14 sm:py-20">
      <div className="rounded-3xl border bg-card p-7 shadow-card sm:p-9">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold">Set a new password</h1>
        {canReset ? (
          <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={busy || !signedIn}>
              Save password
            </Button>
          </form>
        ) : (
          <>
            <p className="mt-3 text-sm text-muted-foreground">
              Open this page from the link in your password reset email.
            </p>
            <Button asChild className="mt-6">
              <Link to="/auth">Back to login</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
