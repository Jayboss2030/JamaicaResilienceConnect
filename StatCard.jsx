import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export default function StatCard({ label, value, hint, icon: Icon, tone = "brand", loading }) {
  const tones = {
    brand: "bg-primary/10 text-primary",
    gold: "bg-amber-400/20 text-amber-700 dark:text-amber-300",
    red: "bg-red-500/15 text-red-700 dark:text-red-300",
    green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    blue: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    neutral: "bg-muted text-muted-foreground",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          {Icon && (
            <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", tones[tone])}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </div>
        <p className="mt-2 font-heading text-2xl font-extrabold tabular-nums">
          {loading ? <span className="inline-block h-7 w-10 animate-pulse rounded bg-muted" /> : value}
        </p>
        {hint && <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}