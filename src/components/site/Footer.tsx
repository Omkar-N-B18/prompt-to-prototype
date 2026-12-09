import { Link } from "@tanstack/react-router";

import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-navy text-primary-foreground">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-display text-lg font-semibold">CareerConnect</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-primary-foreground/75">
            A career guidance and student information portal for school and college students.
          </p>
        </div>
        <nav aria-label="Explore" className="flex flex-col gap-2 text-sm">
          <p className="mb-1 font-semibold text-lavender">Explore</p>
          <Link to="/careers" className="text-primary-foreground/80 hover:text-primary-foreground">Career guidance</Link>
          <Link to="/assessment" className="text-primary-foreground/80 hover:text-primary-foreground">Career assessment</Link>
          <Link to="/courses" className="text-primary-foreground/80 hover:text-primary-foreground">Courses and certifications</Link>
          <Link to="/internships" className="text-primary-foreground/80 hover:text-primary-foreground">Internships and jobs</Link>
          <Link to="/higher-education" className="text-primary-foreground/80 hover:text-primary-foreground">Higher education</Link>
        </nav>
        <nav aria-label="Account" className="flex flex-col gap-2 text-sm">
          <p className="mb-1 font-semibold text-lavender">Account</p>
          <Link to="/login" className="text-primary-foreground/80 hover:text-primary-foreground">Login</Link>
          <Link to="/register" className="text-primary-foreground/80 hover:text-primary-foreground">Register</Link>
          <Link to="/dashboard" className="text-primary-foreground/80 hover:text-primary-foreground">Student dashboard</Link>
          <Link to="/admin" className="text-primary-foreground/80 hover:text-primary-foreground">Admin dashboard</Link>
        </nav>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-primary-foreground/65 sm:px-6">
          Prototype with sample data. Confirm dates, eligibility and fees on each official website.
        </p>
      </div>
    </footer>
  );
}
