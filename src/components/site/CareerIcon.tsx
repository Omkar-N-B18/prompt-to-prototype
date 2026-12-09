import {
  BrainCircuit,
  Briefcase,
  Cloud,
  Code,
  Database,
  Globe,
  Landmark,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  code: Code,
  chart: Database,
  brain: BrainCircuit,
  globe: Globe,
  shield: ShieldCheck,
  cloud: Cloud,
  landmark: Landmark,
  rocket: Rocket,
};

export const CAREER_ICON_KEYS = Object.keys(ICONS);

export function CareerIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Briefcase;
  return <Icon className={className} aria-hidden="true" />;
}
