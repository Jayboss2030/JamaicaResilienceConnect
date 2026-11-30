import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { Loader2, Plus, TriangleAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import StatusPill from "@/components/shared/StatusPill";
import DemoBadge from "@/components/shared/DemoBadge";
import ParishSelect from "@/components/shared/ParishSelect";
import { saveMonitoringRecord } from "@/lib/server-fns";
import { fmtDate } from "@/lib/format";
import { toast } from "sonner";

const CONFIG = {
  rainfall: {
    title: "Rainfall monitoring",
    queryKey: "rainfall-records",
    entity: "RainfallRecord",
    sort: "-measurement_date",
  },
  river: { title: "River monitoring", queryKey: "river-records", entity: "RiverRecord", sort: "-measurement_date" },
  bridge: { title: "Bridge monitoring", queryKey: "bridge-records", entity: "Bridge", sort: "bridge_name" },
};

export default function MonitoringSection({ recordType }) {
  const config = CONFIG[recordType];
  const queryClient = useQueryClient();
  const save = useServerFn(saveMonitoringRecord);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  const { data: records = [], isLoading } = useQuery({
    queryKey: [config.queryKey],
    queryFn: () => base44.entities[config.entity].list(config.sort, 200),
  });

  const openForm = () =>
    setForm({
      parish_name: "",
      community_name: "",
      measurement_date: new Date().toISOString().slice(0, 10),
      river_name: "",
      bridge_name: "",
      monitoring_location: "",
      water_level: "",
      previous_water_level: "",
      rainfall_mm: "",
      measurement_period: "24 hours",
      condition: "Under Assessment",
      previous_closures: "",
      last_inspection_date: "",
      latitude: "",
      longitude: "",
      notes: "",
    });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await save({
        data: {
          record_type: recordType,
          parish_name: form.parish_name,
          community_name: form.community_name || undefined,
          measurement_date: form.measurement_date,
          river_name: form.river_name || undefined,
          bridge_name: form.bridge_name || undefined,
          monitoring_location: form.monitoring_location || undefined,
          water_level: form.water_level === "" ? null : Number(form.water_level),
          previous_water_level: form.previous_water_level === "" ? null : Number(form.previous_water_level),
          rainfall_mm: form.rainfall_mm === "" ? null : Number(form.rainfall_mm),
          measurement_period: form.measurement_period || undefined,
          condition: form.condition || undefined,
          previous_closures: form.previous_closures === "" ? null : Number(form.previous_closures),
          last_inspection_date: form.last_inspection_date || undefined,
          latitude: form.latitude === "" ? null : Number(form.latitude),
          longitude: form.longitude === "" ? null : Number(form.longitude),
          notes: form.notes || undefined,
          data_source: "Simulated demonstration dataset",
          data_quality: "Simulated",
        },
      });
      setForm(null);
      queryClient.invalidateQueries({ queryKey: [config.queryKey] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
      toast.success("Demonstration record saved");
    } catch (error) {
      toast.error(error?.message || "The record could not be saved");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {isLoading ? "Loading records…" : `${records.length} records`} · all values are simulated demonstration data
        </p>
        <div className="flex items-center gap-2">
          <DemoBadge label="Simulated" />
          <Button size="sm" onClick={openForm}>
            <Plus className="mr-1.5 h-4 w-4" /> Add record
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                {recordType === "rainfall" && (
                  <>
                    <TableHead>Community</TableHead>
                    <TableHead>Parish</TableHead>
                    <TableHead>Rainfall</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Quality</TableHead>
                  </>
                )}
                {recordType === "river" && (
                  <>
                    <TableHead>River</TableHead>
                    <TableHead>Monitoring point</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Previous</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Quality</TableHead>
                  </>
                )}
                {recordType === "bridge" && (
                  <>
                    <TableHead>Bridge</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Closures</TableHead>
                    <TableHead>Last inspection</TableHead>
                    <TableHead>Quality</TableHead>
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => (
                <TableRow key={r.id}>
                  {recordType === "rainfall" && (
                    <>
                      <TableCell className="text-sm font-semibold">{r.community_name || "—"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.parish_name}</TableCell>
                      <TableCell className="text-sm font-bold tabular-nums">{r.rainfall_mm} mm</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.measurement_period}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{fmtDate(r.measurement_date)}</TableCell>
                      <TableCell><StatusPill tone="moderate">{r.data_quality || "Simulated"}</StatusPill></TableCell>
                    </>
                  )}
                  {recordType === "river" && (
                    <>
                      <TableCell className="text-sm font-semibold">{r.river_name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {r.community_name}, {r.parish_name}
                        <br />
                        {r.monitoring_location}
                      </TableCell>
                      <TableCell className="text-sm font-bold tabular-nums">{r.water_level} {r.unit || "m"}</TableCell>
                      <TableCell className="text-sm tabular-nums text-muted-foreground">
                        {r.previous_water_level != null ? `${r.previous_water_level} m` : "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{fmtDate(r.measurement_date)}</TableCell>
                      <TableCell><StatusPill tone="moderate">{r.data_quality || "Simulated"}</StatusPill></TableCell>
                    </>
                  )}
                  {recordType === "bridge" && (
                    <>
                      <TableCell className="text-sm font-semibold">{r.bridge_name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.community_name}, {r.parish_name}</TableCell>
                      <TableCell>
                        <StatusPill tone={r.condition === "Poor" ? "high" : r.condition === "Fair" ? "moderate" : r.condition === "Good" ? "low" : "info"}>
                          {r.condition}
                        </StatusPill>
                      </TableCell>
                      <TableCell className="text-sm tabular-nums">{r.previous_closures ?? 0}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{fmtDate(r.last_inspection_date)}</TableCell>
                      <TableCell><StatusPill tone="moderate">{r.data_quality || "Simulated"}</StatusPill></TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {recordType === "bridge"
          ? "Bridge condition records are decision-support suggestions only. The platform never declares a bridge safe, unsafe or structurally compromised."
          : "These values are simulated for the prototype. They are not measurements and must not be read as live or official monitoring."}
      </p>

      <Dialog open={!!form} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add {recordType} record</DialogTitle>
            <DialogDescription>Saved as simulated demonstration data with its limitations noted.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={submit} className="grid gap-3">
              {recordType !== "rainfall" && (
                <div>
                  <Label htmlFor="m-name">{recordType === "river" ? "River name" : "Bridge name"}</Label>
                  <Input
                    id="m-name"
                    className="mt-1.5"
                    value={recordType === "river" ? form.river_name : form.bridge_name}
                    onChange={(e) => setForm({ ...form, [recordType === "river" ? "river_name" : "bridge_name"]: e.target.value })}
                    required
                  />
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="m-parish">Parish</Label>
                  <div className="mt-1.5">
                    <ParishSelect id="m-parish" value={form.parish_name} onChange={(v) => setForm({ ...form, parish_name: v })} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="m-comm">Community</Label>
                  <Input id="m-comm" className="mt-1.5" value={form.community_name} onChange={(e) => setForm({ ...form, community_name: e.target.value })} />
                </div>
              </div>

              {recordType === "river" && (
                <>
                  <div>
                    <Label htmlFor="m-loc">Monitoring location</Label>
                    <Input id="m-loc" className="mt-1.5" value={form.monitoring_location} onChange={(e) => setForm({ ...form, monitoring_location: e.target.value })} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="m-level">Water level (m)</Label>
                      <Input id="m-level" type="number" step="0.01" className="mt-1.5" value={form.water_level} onChange={(e) => setForm({ ...form, water_level: e.target.value })} required />
                    </div>
                    <div>
                      <Label htmlFor="m-prev">Previous level (m)</Label>
                      <Input id="m-prev" type="number" step="0.01" className="mt-1.5" value={form.previous_water_level} onChange={(e) => setForm({ ...form, previous_water_level: e.target.value })} />
                    </div>
                  </div>
                </>
              )}

              {recordType === "rainfall" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="m-mm">Rainfall (mm)</Label>
                    <Input id="m-mm" type="number" step="0.1" className="mt-1.5" value={form.rainfall_mm} onChange={(e) => setForm({ ...form, rainfall_mm: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="m-period">Period</Label>
                    <Select value={form.measurement_period} onValueChange={(v) => setForm({ ...form, measurement_period: v })}>
                      <SelectTrigger id="m-period" className="mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["1 hour", "6 hours", "24 hours", "72 hours"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {recordType === "bridge" && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="m-cond">Historical condition</Label>
                      <Select value={form.condition} onValueChange={(v) => setForm({ ...form, condition: v })}>
                        <SelectTrigger id="m-cond" className="mt-1.5"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["Good", "Fair", "Poor", "Under Assessment"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="m-closures">Previous closures</Label>
                      <Input id="m-closures" type="number" className="mt-1.5" value={form.previous_closures} onChange={(e) => setForm({ ...form, previous_closures: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="m-insp">Last inspection</Label>
                      <Input id="m-insp" type="date" className="mt-1.5" value={form.last_inspection_date} onChange={(e) => setForm({ ...form, last_inspection_date: e.target.value })} />
                    </div>
                    <div>
                      <Label htmlFor="m-lat">Latitude</Label>
                      <Input id="m-lat" type="number" step="0.0001" className="mt-1.5" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
                    </div>
                    <div>
                      <Label htmlFor="m-lng">Longitude</Label>
                      <Input id="m-lng" type="number" step="0.0001" className="mt-1.5" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
                    </div>
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="m-date">Measurement date</Label>
                <Input id="m-date" type="date" className="mt-1.5" value={form.measurement_date} onChange={(e) => setForm({ ...form, measurement_date: e.target.value })} required />
              </div>
              <div>
                <Label htmlFor="m-notes">Notes and limitations</Label>
                <Textarea id="m-notes" className="mt-1.5" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForm(null)}>Cancel</Button>
                <Button type="submit" disabled={busy}>
                  {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null} Save record
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}