import { cn } from "@/lib/utils";

/**
 * Severity / status indicator. Colour is always paired with a written label,
 * never used on its own to communicate meaning.
 */
const TONES = {
  low: "border-emerald-600/30 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
  moderate: "border-yellow-600/30 bg-yellow-400/15 text-yellow-800 dark:text-yellow-300",
  high: "border-orange-600/30 bg-orange-500/15 text-orange-800 dark:text-orange-300",
  critical: "border-red-600/30 bg-red-500/15 text-red-800 dark:text-red-300",
  neutral: "border-border bg-muted text-muted-foreground",
  info: "border-sky-600/30 bg-sky-500/12 text-sky-800 dark:text-sky-300",
  brand: "border-primary/30 bg-primary/10 text-primary",
  gold: "border-amber-600/30 bg-amber-400/15 text-amber-800 dark:text-amber-300"
};

export default function StatusPill({ tone = "neutral", children, className, dot = true }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        TONES[tone] ?? TONES.neutral,
        className
      )}>
      
      
      {children}
    </span>);

}

export function riskTone(category) {
  switch (category) {
    case "Critical":
      return "critical";
    case "High":
      return "high";
    case "Moderate":
      return "moderate";
    case "Low":
      return "low";
    default:
      return "neutral";
  }
}

export function incidentTone(status) {
  switch (status) {
    case "Verified":
      return "low";
    case "Under Review":
      return "moderate";
    case "Resolved":
      return "info";
    case "Rejected":
      return "critical";
    case "Closed":
      return "neutral";
    case "Submitted":
    default:
      return "gold";
  }
}