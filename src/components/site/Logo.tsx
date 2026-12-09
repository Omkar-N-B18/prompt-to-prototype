import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-navy" />
      <path d="M32 15 9 26.5 32 38l23-11.5z" className="fill-primary-foreground" />
      <path
        d="M19 34.5V43c0 3.2 5.8 7 13 7s13-3.800 13-7v-8.500L32 41z"
        className="fill-lavender"
      />
      <path d="M53 28v12" className="stroke-lavender" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-tight">
        Career<span className="text-violet">Connect</span>
      </span>
    </span>
  );
}
