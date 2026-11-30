import { Accessibility, ExternalLink, MapPin, MapPinOff, Phone, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import StatusPill from "@/components/shared/StatusPill";
import ShelterStatusSwitch from "@/components/shared/ShelterStatusSwitch";
import { shelterStatusTone } from "@/lib/incident-actions";
import { shelterStatusInfo } from "@/lib/shelter-status";
import { fmtDate } from "@/lib/format";

export default function ShelterCard({ shelter }) {
  const hasCoords = typeof shelter.latitude === "number" && typeof shelter.longitude === "number";
  const status = shelter.operational_status || "Requires verification";
  const statusInfo = shelterStatusInfo(shelter);

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-heading text-base font-bold leading-snug">{shelter.name}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {shelter.community_name ? `${shelter.community_name}, ` : ""}
              {shelter.parish_name} Parish
              {shelter.shelter_type ? ` · ${shelter.shelter_type}` : ""}
            </p>
          </div>
          <StatusPill tone={shelterStatusTone(status)}>{status}</StatusPill>
        </div>

        <dl className="mt-4 grid flex-1 gap-2 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{shelter.address || "No address recorded in the source listing"}</span>
          </div>
          {shelter.capacity != null && (
            <div className="flex items-start gap-2">
              <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Capacity {shelter.capacity}</span>
            </div>
          )}
          {shelter.accessibility && (
            <div className="flex items-start gap-2">
              <Accessibility className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{shelter.accessibility}</span>
            </div>
          )}
          {shelter.contact_phone && (
            <div className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {shelter.contact_name || "Contact"}: {shelter.contact_phone}
              </span>
            </div>
          )}
          {!hasCoords && (
            <div className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
              <MapPinOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Map location requires verification — this record is list-only.</span>
            </div>
          )}
        </dl>

        <div className="mt-4 grid gap-1.5 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground">Directory: </span>
            {shelter.directory_status || "Listed in official directory"}
            {shelter.source_year ? ` (${shelter.source_year})` : ""}
          </p>
          {shelter.source_name && (
            <p className="truncate">
              <span className="font-semibold text-foreground">Source: </span>
              {shelter.source_url ? (
                <a href={shelter.source_url} target="_blank" rel="noreferrer noopener" className="text-primary underline-offset-4 hover:underline">
                  {shelter.source_name} <ExternalLink className="inline h-3 w-3" />
                </a>
              ) : (
                shelter.source_name
              )}
            </p>
          )}
          <div className="flex items-end justify-between gap-3">
            <div className="grid min-w-0 gap-1.5">
              <p>
                <span className="font-semibold text-foreground">Status updated: </span>
                {shelter.last_status_update ? fmtDate(shelter.last_status_update) : "Not confirmed by an authorised update"}
                {statusInfo.stale && (
                  <span className="font-semibold text-amber-700 dark:text-amber-300"> · may be outdated</span>
                )}
              </p>
              <p className="text-amber-700 dark:text-amber-300">
                A directory listing does not confirm this shelter is open. Follow official instructions.
              </p>
            </div>
            <ShelterStatusSwitch state={statusInfo.state} hint={statusInfo.source ? `Recorded by ${statusInfo.source}` : undefined} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}