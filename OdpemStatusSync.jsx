import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { syncOdpemShelterStatuses } from "@/lib/server-fns-shelter-status";
import { fmtDateTime } from "@/lib/format";
import { toast } from "sonner";

/** Pulls the official Open/Closed status for every shelter from the ODPEM map. */
export default function OdpemStatusSync() {
  const sync = useServerFn(syncOdpemShelterStatuses);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    setBusy(true);
    try {
      const response = await sync();
      setResult(response);
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ["shelters"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      const message = error?.message || "The ODPEM statuses could not be refreshed.";
      setResult({ ok: false, message });
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent className="grid gap-3 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-heading text-sm font-bold">ODPEM shelter status</h2>
            <p className="mt-1 max-w-2xl text-xs text-muted-foreground">
              Reads the published Active or Closed status of every shelter from the official ODPEM shelter map and records
              it against the matching shelter. Unmatched shelters keep their current status and stay unconfirmed.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={run} disabled={busy}>
            {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
            Refresh from ODPEM
          </Button>
        </div>
        {result && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
              result.ok
                ? "border-border bg-muted/40 text-muted-foreground"
                : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
            }`}
          >
            {result.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p>{result.message}</p>
              {result.ok && (
                <p className="mt-1">
                  Last successful update {fmtDateTime(result.checkedAt)}
                  {result.unmatchedCount > 0 ? ` · ${result.unmatchedCount} shelters had no official match` : ""}
                </p>
              )}
              {result.ok && result.unmatchedSample?.length > 0 && (
                <p className="mt-1">Unmatched: {result.unmatchedSample.join(", ")}</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}