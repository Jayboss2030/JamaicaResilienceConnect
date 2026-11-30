import { Image } from "@/components/ui/image";
import { APP_LOGO_URL } from "@/lib/branding";

/**
 * Brand mark for the map section. Sits in the top-left of the map over a white
 * chip so it stays legible on any tile, and ignores pointer events so it never
 * blocks panning or a marker underneath.
 */
export default function MapBrandLogo() {
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg bg-white/95 px-2 py-1.5 shadow-sm ring-1 ring-black/10">
      <Image
        src={APP_LOGO_URL}
        alt="Jamaica Resilience Connect — Prepare, Respond, Recover"
        className="h-8 w-auto sm:h-9"
        fittingType="fit"
      />
    </div>
  );
}