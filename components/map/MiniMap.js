"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { addTiles, loadLeaflet, whenVisible } from "@/components/map/leaflet";

/**
 * A small map of one place, drawn as a shaded circle rather than a pin: it shows
 * the neighbourhood, not the exact plot. Loads when scrolled into view.
 */
export default function MiniMap({ lat, lng, zoom = 14, radius = 700, label, className = "" }) {
  const box = useRef(null);

  useEffect(() => {
    const element = box.current;
    let cancelled = false;
    let map = null;
    const stopWaiting = whenVisible(element, () => {
      loadLeaflet().then((L) => {
        if (cancelled) return;
        // On touch screens a one-finger drag scrolls the page instead of the map.
        map = L.map(element, { scrollWheelZoom: false, dragging: !window.matchMedia("(pointer: coarse)").matches });
        addTiles(L, map);
        map.setView([lat, lng], zoom);
        L.circle([lat, lng], { radius, color: "#12594c", weight: 2, fillColor: "#12594c", fillOpacity: 0.12 }).addTo(map);
      });
    });
    return () => {
      cancelled = true;
      stopWaiting();
      map?.remove();
    };
  }, [lat, lng, zoom, radius]);

  return <div ref={box} className={`map-box map-box--mini ${className}`.trim()} role="region" aria-label={label} />;
}
