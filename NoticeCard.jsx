import { CalendarClock, MapPin, ShieldAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import StatusPill, { riskTone } from "@/components/shared/StatusPill";
import DemoBadge from "@/components/shared/DemoBadge";
import { fmtDate, isExpired } from "@/lib/format";

export default function NoticeCard({ notice }) {
  const expired = isExpired(notice);
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill tone={riskTone(notice.severity)}>{notice.severity || "Low"} severity</StatusPill>
          <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {notice.category}
          </span>
          {notice.is_demo && <DemoBadge label="Simulated notice" />}
          {expired && <StatusPill tone="neutral">Expired</StatusPill>}
        </div>

        <h3 className="mt-3 font-heading text-lg font-bold leading-snug">{notice.title}</h3>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Issued by {notice.issuing_authority || "Prototype demonstration notice"}
          {notice.source_url ? (
            <>
              {" · "}
              <a href={notice.source_url} target="_blank" rel="noreferrer noopener" className="text-primary underline-offset-4 hover:underline">
                Source
              </a>
            </>
          ) : null}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{notice.description}</p>

        {notice.preparedness_instructions && (
          <div className="mt-4 rounded-lg border border-primary/20 bg-primary/[0.05] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> What to do
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{notice.preparedness_instructions}</p>
          </div>
        )}

        <dl className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
          <div className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-medium text-foreground">Affected areas: </span>
              {notice.affected_parishes?.length
                ? [...(notice.affected_parishes || []), ...(notice.affected_communities || [])].join(", ")
                : "Island-wide (demonstration)"}
            </span>
          </div>
          <div className="flex items-start gap-1.5">
            <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-medium text-foreground">Published: </span>
              {fmtDate(notice.publication_date)}
              {notice.expiration_date ? ` · Expires ${fmtDate(notice.expiration_date)}` : ""}
            </span>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}