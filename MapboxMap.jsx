import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { JAMAICA_CENTER, MAP_STYLE, MAPBOX_TOKEN } from "@/lib/mapbox";

const TONE_COLOURS = {
  green: "#087A45",
  gold: "#E4B83F",
  orange: "#EA580C",
  red: "#DC2626",
  slate: "#64748B",
  blue: "#2563EB",
};

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ESCAPES[c]);

function popupHtml(marker) {
  const parts = [`<strong style="display:block;font-size:13px;line-height:1.3">${escapeHtml(marker.label)}</strong>`];
  if (marker.subtitle) parts.push(`<span style="display:block;margin-top:2px;color:#475569">${escapeHtml(marker.subtitle)}</span>`);
  if (marker.meta) parts.push(`<span style="display:block;margin-top:4px;color:#475569">${escapeHtml(marker.meta)}</span>`);
  if (marker.source) parts.push(`<span style="display:block;margin-top:4px;color:#64748B">Source: ${escapeHtml(marker.source)}</span>`);
  return `<div style="max-width:220px;font-size:12px;line-height:1.45;font-family:inherit">${parts.join("")}</div>`;
}

/**
 * Mapbox GL map. The map instance is created once and only the markers are
 * swapped when filters change, so panning, zooming and tile requests are not
 * repeated on every render.
 */
export default function MapboxMap({ markers = [], height = 420, zoom = 8 }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const appliedRef = useRef("");
  const initialZoom = useRef(zoom);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const valid = markers.filter((m) => typeof m.lat === "number" && typeof m.lng === "number");
  const signature = valid.map((m) => `${m.id}:${m.lat}:${m.lng}:${m.tone || ""}`).join("|");

  useEffect(() => {
    if (!MAPBOX_TOKEN) {
      setError("The map is not configured yet.");
      return;
    }
    if (!containerRef.current || mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    let map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: MAP_STYLE,
        center: [JAMAICA_CENTER.lng, JAMAICA_CENTER.lat],
        zoom: initialZoom.current,
        minZoom: 5,
        maxZoom: 16,
      });
    } catch {
      setError("The map could not start in this browser.");
      return;
    }

    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    const onLoad = () => {
      setError("");
      setReady(true);
    };
    const onError = (event) => {
      const message = String(event?.error?.message || "");
      if (/token|401|403|unauthor|style/i.test(message)) {
        setError("The map could not be loaded. The shelter list below shows the same information.");
      }
    };
    const onResize = () => map.resize();

    map.on("load", onLoad);
    map.on("error", onError);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      map.off("load", onLoad);
      map.off("error", onError);
      map.remove();
      mapRef.current = null;
      markersRef.current = [];
      appliedRef.current = "";
      setReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const key = `${signature}|${zoom}`;
    if (appliedRef.current === key) return;
    appliedRef.current = key;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (!valid.length) {
      map.easeTo({ center: [JAMAICA_CENTER.lng, JAMAICA_CENTER.lat], zoom: Math.max(initialZoom.current, 7), duration: 0 });
      return;
    }

    const bounds = new mapboxgl.LngLatBounds();
    valid.forEach((marker) => {
      const el = document.createElement("div");
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", marker.label || "Map marker");
      el.style.cssText = [
        "width:18px",
        "height:18px",
        "border-radius:9999px",
        "border:2px solid #ffffff",
        `background:${TONE_COLOURS[marker.tone] || TONE_COLOURS.green}`,
        "box-shadow:0 1px 4px rgba(15,23,42,.35)",
        "cursor:pointer",
      ].join(";");

      const instance = new mapboxgl.Marker({ element: el })
        .setLngLat([marker.lng, marker.lat])
        .setPopup(new mapboxgl.Popup({ offset: 16, maxWidth: "260px" }).setHTML(popupHtml(marker)))
        .addTo(map);

      markersRef.current.push(instance);
      bounds.extend([marker.lng, marker.lat]);
    });

    if (valid.length === 1) {
      map.easeTo({ center: [valid[0].lng, valid[0].lat], zoom: Math.min(Math.max(zoom, 9), 14), duration: 0 });
    } else {
      map.fitBounds(bounds, { padding: 48, maxZoom: zoom, duration: 0 });
    }
  }, [ready, signature, zoom]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-border" style={{ height }}>
      <div ref={containerRef} className="h-full w-full" />
      {error && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-1 bg-card/95 px-6 text-center">
          <p className="text-sm font-semibold">Map unavailable</p>
          <p className="max-w-sm text-xs text-muted-foreground">{error}</p>
        </div>
      )}
    </div>
  );
}