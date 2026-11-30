import { useMemo, useState } from "react";
import { List, LocateFixed, Map as MapIcon, Search, LifeBuoy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ParishSelect from "@/components/shared/ParishSelect";
import CommunitySelect from "@/components/shared/CommunitySelect";
import ShelterCard from "@/components/shelters/ShelterCard";
import MapShell from "@/components/maps/MapShell";
import EmptyState from "@/components/shared/EmptyState";
import { useShelters } from "@/hooks/useShelters";
import { shelterStatusTone } from "@/lib/incident-actions";
import { toast } from "sonner";

const TYPES = ["Primary school", "High school", "All-age school", "Community centre", "Church hall", "Health centre", "Other"];
const STATUSES = ["Activated and open", "Not currently activated", "Requires verification", "Temporarily unavailable", "Closed", "Unknown"];

const MARKER_TONE = {
  low: "green",
  info: "blue",
  moderate: "gold",
  high: "orange",
  critical: "red",
  neutral: "slate"
};

/** Shared shelter finder used by the public site and the citizen application. */
export default function ShelterExplorer({ defaultParish = "all", enableNearMe = false }) {
  const [parish, setParish] = useState(defaultParish);
  const [community, setCommunity] = useState("all");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState("list");
  const [coords, setCoords] = useState(null);

  const { data: shelters = [], isLoading, error } = useShelters();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = shelters.
    filter((s) => s.directory_status !== "Removed from directory").
    filter((s) => parish === "all" ? true : s.parish_name === parish).
    filter((s) => {
      if (community === "all") return true;
      if (s.community_name === community) return true;
      return Array.isArray(s.communities_served) && s.communities_served.includes(community);
    }).
    filter((s) => type === "all" ? true : s.shelter_type === type).
    filter((s) => status === "all" ? true : (s.operational_status || "Requires verification") === status).
    filter((s) => {
      if (!q) return true;
      return [s.name, s.address, s.community_name, s.parish_name].filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
    });

    if (!coords) return list;
    const toRad = (v) => v * Math.PI / 180;
    return [...list].
    map((s) => {
      if (typeof s.latitude !== "number") return { ...s, distance: Infinity };
      const dLat = toRad(s.latitude - coords.lat);
      const dLon = toRad(s.longitude - coords.lng);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(coords.lat)) * Math.cos(toRad(s.latitude)) * Math.sin(dLon / 2) ** 2;
      return { ...s, distance: 6371 * 2 * Math.asin(Math.sqrt(a)) };
    }).
    sort((a, b) => a.distance - b.distance);
  }, [shelters, parish, community, search, type, status, coords]);

  const mapped = filtered.filter((s) => typeof s.latitude === "number" && typeof s.longitude === "number");
  const unmapped = filtered.length - mapped.length;

  const markers = mapped.map((s) => ({
    id: s.id,
    lat: s.latitude,
    lng: s.longitude,
    label: s.name,
    subtitle: `${s.community_name ? `${s.community_name}, ` : ""}${s.parish_name} · ${s.operational_status || "Requires verification"}`,
    meta: s.address,
    source: s.source_name,
    tone: MARKER_TONE[shelterStatusTone(s.operational_status || "Requires verification")] || "gold"
  }));

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location is not available on this device. Choose your parish instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Shelters sorted by distance from your location.");
      },
      () => toast.error("Location permission was not granted. You can still choose a parish and community.")
    );
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 border border-border bg-card p-4 md:grid-cols-2 lg:grid-cols-3 rounded-xl">
        <div>
          <Label htmlFor="sh-parish" className="text-xs">Parish</Label>
          <div className="mt-1.5">
            <ParishSelect
              id="sh-parish"
              value={parish}
              allowAll
              onChange={(v) => {
                setParish(v);
                setCommunity("all");
              }} />
            
          </div>
        </div>
        <div>
          <Label htmlFor="sh-comm" className="text-xs">Community</Label>
          <div className="mt-1.5">
            <CommunitySelect
              id="sh-comm"
              parishName={parish === "all" ? null : parish}
              value={community}
              onChange={setCommunity}
              allowAll
              placeholder={parish === "all" ? "Choose a parish to filter" : "Select a community"} />
            
          </div>
        </div>
        <div>
          <Label htmlFor="sh-search" className="text-xs">Search by name or address</Label>
          <div className="relative mt-1.5">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="sh-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Shelter name or address" className="pl-9" />
          </div>
        </div>
        <div>
          <Label htmlFor="sh-type" className="text-xs">Shelter type</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger id="sh-type" className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="sh-status" className="text-xs">Operational status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="sh-status" className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any status</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end gap-2">
          {enableNearMe &&
          <Button variant="outline" onClick={useMyLocation} className="flex-1">
              <LocateFixed className="mr-1.5 h-4 w-4" /> Near me
            </Button>
          }
          <Button
            variant={view === "list" ? "default" : "outline"}
            onClick={() => setView("list")}
            className={enableNearMe ? "" : "flex-1"}
            aria-label="List view">
            
            <List className="mr-1.5 h-4 w-4" /> List
          </Button>
          <Button
            variant={view === "map" ? "default" : "outline"}
            onClick={() => setView("map")}
            className={enableNearMe ? "" : "flex-1"}
            aria-label="Map view">
            
            <MapIcon className="mr-1.5 h-4 w-4" /> Map
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p>
          {isLoading ? "Loading shelters…" : `${filtered.length} shelter${filtered.length === 1 ? "" : "s"} shown`}
          {parish !== "all" ? ` in ${parish}` : ""}
          {unmapped > 0 ? ` · ${unmapped} without a verified map location` : ""}
        </p>
      </div>

      {error ?
      <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Shelter records could not be loaded. Please refresh the page.
        </div> :
      isLoading ?
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div> :
      filtered.length === 0 ?
      <EmptyState
        icon={LifeBuoy}
        title="No shelters match these filters"
        description="Try a different parish, clear the search box, or set the operational status filter back to Any status." /> :

      view === "map" ?
      <div className="grid gap-4">
          {markers.length > 0 ?
        <MapShell
          markers={markers}
          height={470}
          zoom={parish === "all" ? 8 : 10}
          brand
          fallback="Every shelter in the results is listed below the map, including those without coordinates." /> :


        <div className="rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
              None of these shelter records has a verified map location yet. Use the list below — an administrator can add or
              verify coordinates.
            </div>
        }
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) =>
          <div key={s.id} className="rounded-lg border border-border bg-card p-3 text-sm">
                <p className="font-semibold">{s.name}</p>
                <p className="text-xs text-muted-foreground">
                  {s.community_name ? `${s.community_name}, ` : ""}{s.parish_name} · {s.operational_status || "Requires verification"}
                </p>
                {typeof s.latitude !== "number" && <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">Location requires verification</p>}
              </div>
          )}
          </div>
        </div> :

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) =>
        <div key={s.id}>
              <ShelterCard shelter={s} />
              {coords && Number.isFinite(s.distance) &&
          <p className="mt-1 text-xs text-muted-foreground">About {s.distance.toFixed(1)} km away</p>
          }
            </div>
        )}
        </div>
      }
    </div>);

}