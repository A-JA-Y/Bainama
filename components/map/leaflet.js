// Loads the map library only when a map is about to be seen, so pages without a
// visible map never download it. Browser only.

let loading;

export function loadLeaflet() {
  loading ||= import("leaflet").then((module) => module.default || module);
  return loading;
}

const TILES = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_";

/** Quiet grey base map with place labels on top, so our pins are the only colour. */
export function addTiles(L, map) {
  L.tileLayer(`${TILES}Base/MapServer/tile/{z}/{y}/{x}`, {
    maxZoom: 16,
    attribution: "© Esri, HERE, Garmin, OpenStreetMap",
  }).addTo(map);
  L.tileLayer(`${TILES}Reference/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 16 }).addTo(map);
}

/** Run `start` once, the first time `element` is on (or close to) the screen. Returns a cleanup. */
export function whenVisible(element, start) {
  if (!("IntersectionObserver" in window)) {
    start();
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    },
    { rootMargin: "200px" },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
