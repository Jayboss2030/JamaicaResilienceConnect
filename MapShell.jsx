import { Suspense, lazy } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { MapPinOff } from "lucide-react";
import MapBrandLogo from "@/components/maps/MapBrandLogo";

const MapboxMap = lazy(() => import("@/components/maps/MapboxMap"));

/**
 * Wraps the map so a failure to load tiles or the library never removes the
 * information: the fallback keeps the list-based alternative available.
 */
export default function MapShell({ markers = [], height = 420, zoom = 9, fallback, brand = false }) {
  return (
    <ClientOnly
      fallback={
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center"
          style={{ height }}
        >
          <MapPinOff className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold">Map preview is loading</p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {fallback || "The list below contains the same information, so you can keep working without the map."}
          </p>
        </div>
      }
    >
      <Suspense
        fallback={
          <div
            className="flex items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground"
            style={{ height }}
          >
            Loading map…
          </div>
        }
      >
        <div className="relative">
          <MapboxMap markers={markers} height={height} zoom={zoom} />
          {brand && <MapBrandLogo />}
        </div>
      </Suspense>
    </ClientOnly>
  );
}