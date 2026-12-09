import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";

import { Logo } from "./Logo";

const LINKS = [
  { to: "/careers", label: "Careers" },
  { to: "/assessment", label: "Assessment" },
  { to: "/courses", label: "Courses" },
  { to: "/internships", label: "Internships" },
  { to: "/higher-education", label: "Higher Education" },
] as const;

export function Navbar() {
  const { currentStudent, isAdmin, signOut } = useAppStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const signedIn = Boolean(currentStudent) || isAdmin;

  const handleSignOut = () => {
    signOut();
    setOpen(false);
    void navigate({ to: "/" });
  };

  const account = (
    <>
      {isAdmin && (
        <Button asChild variant="outline" size="sm">
          <Link to="/admin" onClick={() => setOpen(false)}>
            <ShieldCheck /> Admin
          </Link>
        </Button>
      )}
      {currentStudent && (
        <Button asChild variant="outline" size="sm">
          <Link to="/dashboard" onClick={() => setOpen(false)}>
            <LayoutDashboard /> Dashboard
          </Link>
        </Button>
      )}
      {signedIn ? (
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut /> Log out
        </Button>
      ) : (
        <>
          <Button asChild variant="ghost" size="sm">
            <Link to="/login" onClick={() => setOpen(false)}>
              Login
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/register" onClick={() => setOpen(false)}>
              Register
            </Link>
          </Button>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="CareerConnect home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
              activeProps={{ className: "bg-secondary text-secondary-foreground" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">{account}</div>

        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>

      {open && (
        <div className="border-t bg-background lg:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
                activeProps={{ className: "bg-secondary" }}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-wrap gap-2 border-t pt-3">{account}</div>
          </nav>
        </div>
      )}
    </header>
  );
}
