import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marks records that are simulated demonstration data for the academic prototype. */
export default function DemoBadge({ label = "Demonstration data", className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300",
        className
      )}>
      
      
      {label}
    </span>);

}