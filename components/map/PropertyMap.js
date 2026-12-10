"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { addTiles, loadLeaflet, whenVisible } from "@/components/map/leaflet";

const FIT = { paddingTopLeft: [44, 44], paddingBottomRight: [44, 56], maxZoom: 14, animate: false };
const NEAR_X = 104; // pins closer than this on screen (in pixels) are shown as one
const NEAR_Y = 36;

/**
 * A map of properties with price pins.
 *
 * `pins`: [{ id, lat, lng, pin, title, href, priceLabel, where, placeLabel, city }]
 * Pins that would overlap at the current zoom are shown as one ("Jaypee Greens · 5",
 * "Greater Noida · 9", "12 properties"). Selecting such a pin zooms in until its properties
 * separate; properties at the very same spot open a small card with links instead.
 * `wheelZoom` lets the mouse wheel zoom: only for a page that is mostly map, since it
 * otherwise traps people scrolling past.
 * `activeIds` highlights pins (e.g. the card under the pointer) and `onHover(ids)` reports
 * the properties behind the pin under the pointer.
 */
export default function PropertyMap({ pins, activeIds, onHover, wheelZoom = false, label = "Map of these properties", className = "" }) {
  const box = useRef(null);
  const markers = useRef([]);
  const pendingFit = useRef(null);
  const hover = useRef(onHover);
  const active = useRef(activeIds);
  const [ctx, setCtx] = useState(null);

  useEffect(() => {
    hover.current = onHover;
  }, [onHover]);

  // Create the map the first time its box is on screen.
  useEffect(() => {
    const element = box.current;
    let cancelled = false;
    let map = null;
    const stopWaiting = whenVisible(element, () => {
      loadLeaflet().then((L) => {
        if (cancelled) return;
        map = L.map(element, { scrollWheelZoom: wheelZoom, zoomControl: true }).setView([28.52, 77.42], 10);
        map.attributionControl.setPrefix(false);
        addTiles(L, map);
        setCtx({ L, map, layer: L.layerGroup().addTo(map) });
      });
    });
    // The box changes size when the list/map toggle shows it: tell the map, then frame the pins.
    const resize = new ResizeObserver(() => {
      if (!map || !element.offsetWidth) return;
      map.invalidateSize();
      if (pendingFit.current) {
        map.fitBounds(pendingFit.current, FIT);
        pendingFit.current = null;
      }
    });
    resize.observe(element);
    return () => {
      cancelled = true;
      stopWaiting();
      resize.disconnect();
      map?.remove();
      setCtx(null);
    };
  }, [wheelZoom]);

  // Draw the pins, and draw them again whenever the zoom changes what overlaps.
  useEffect(() => {
    if (!ctx) return;
    const { L, map, layer } = ctx;

    const draw = () => {
      layer.clearLayers();
      markers.current = [];
      for (const group of groupPins(pins, (pin) => map.project([pin.lat, pin.lng], map.getZoom()))) {
        const bounds = L.latLngBounds(group.map((pin) => [pin.lat, pin.lng]));
        const sameSpot = new Set(group.map(spot)).size === 1;
        const zoomsIn = !sameSpot && map.getZoom() < map.getMaxZoom();
        const face = document.createElement("span");
        face.className = group.length > 1 ? "map-pin map-pin--many" : "map-pin";
        face.textContent = pinText(group);
        const marker = L.marker(bounds.getCenter(), {
          icon: L.divIcon({ className: "map-pin-anchor", html: face, iconSize: null }),
          keyboard: true,
          title: group.length === 1 ? group[0].title : `${group.length} properties${zoomsIn ? ". Select to zoom in" : ""}`,
        });
        if (zoomsIn) {
          const zoomIn = () => map.fitBounds(bounds, { ...FIT, maxZoom: map.getMaxZoom(), animate: true });
          marker.on("click", zoomIn);
          marker.on("keypress", (event) => event.originalEvent?.key === "Enter" && zoomIn());
        } else {
          marker.bindPopup(() => popup(group), { maxWidth: 270, minWidth: 200, offset: [0, -12] });
        }
        const ids = group.map((pin) => pin.id);
        marker.on("mouseover", () => hover.current?.(ids));
        marker.on("mouseout", () => hover.current?.([]));
        marker.addTo(layer);
        markers.current.push({ ids, marker, face });
      }
      highlight(markers.current, active.current);
    };

    if (pins.length) {
      const bounds = L.latLngBounds(pins.map((pin) => [pin.lat, pin.lng]));
      if (box.current.offsetWidth) map.fitBounds(bounds, FIT);
      else pendingFit.current = bounds;
    }
    draw();
    map.on("zoomend", draw);
    return () => {
      map.off("zoomend", draw);
    };
  }, [ctx, pins]);

  // Highlight the pins of the properties being pointed at in the list.
  useEffect(() => {
    active.current = activeIds;
    highlight(markers.current, activeIds);
  }, [activeIds]);

  return <div ref={box} className={`map-box ${className}`.trim()} role="region" aria-label={label} />;
}

const spot = (pin) => `${pin.lat.toFixed(3)},${pin.lng.toFixed(3)}`;

/** Put pins that would sit on top of each other on screen into one group. */
function groupPins(pins, toPoint) {
  const groups = [];
  for (const pin of pins) {
    const point = toPoint(pin);
    const near = groups.find((group) => Math.abs(group.point.x - point.x) < NEAR_X && Math.abs(group.point.y - point.y) < NEAR_Y);
    if (near) near.pins.push(pin);
    else groups.push({ point, pins: [pin] });
  }
  return groups.map((group) => group.pins);
}

/** The price for one property; the shared place and a count for several. */
function pinText(group) {
  if (group.length === 1) return group[0].pin;
  const shared = (key) => (group.every((pin) => pin[key] && pin[key] === group[0][key]) ? group[0][key] : "");
  const place = shared("placeLabel").replace(/^Sector /, "Sec ") || shared("city");
  return place ? `${place} · ${group.length}` : `${group.length} properties`;
}

function highlight(list, activeIds) {
  const active = new Set(activeIds || []);
  for (const { ids, marker, face } of list) {
    const on = ids.some((id) => active.has(id));
    face.classList.toggle("is-on", on);
    marker.setZIndexOffset(on ? 1000 : 0);
  }
}

/** The card a pin opens. Built with DOM calls so property text is never read as HTML. */
function popup(group) {
  const root = document.createElement("div");
  root.className = "map-pop";
  if (group.length > 1) {
    const head = document.createElement("p");
    head.className = "map-pop__head";
    head.textContent = `${group.length} properties in ${group[0].placeLabel || group[0].city || "this area"}`;
    root.append(head);
  }
  for (const pin of group.slice(0, 8)) {
    const link = document.createElement("a");
    link.className = "map-pop__item";
    link.href = pin.href;
    const title = document.createElement("strong");
    title.textContent = pin.title;
    const price = document.createElement("span");
    price.textContent = pin.priceLabel;
    const where = document.createElement("small");
    where.textContent = pin.where;
    link.append(title, price, where);
    root.append(link);
  }
  if (group.length > 8) {
    const more = document.createElement("p");
    more.className = "map-pop__more";
    more.textContent = `and ${group.length - 8} more here`;
    root.append(more);
  }
  return root;
}
