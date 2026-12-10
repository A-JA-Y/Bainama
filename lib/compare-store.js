"use client";

// The projects a visitor has picked to compare, kept in their browser (no account needed).
// Each entry is { slug, name }: the name lets the compare bar show what was picked without
// asking the server.
import { useMemo, useSyncExternalStore } from "react";
import { COMPARE_MAX } from "@/lib/compare";

const KEY = "bainama:compare";
const listeners = new Set();
let fullNotice = false;
let noticeTimer = null;

function parse(raw) {
  try {
    const value = JSON.parse(raw || "[]");
    if (!Array.isArray(value)) return [];
    return value
      .filter((item) => item && typeof item.slug === "string" && /^[a-z0-9-]{1,100}$/.test(item.slug))
      .map((item) => ({ slug: item.slug, name: String(item.name || item.slug).slice(0, 120) }))
      .slice(0, COMPARE_MAX);
  } catch {
    return [];
  }
}

function getSnapshot() {
  try {
    return window.localStorage.getItem(KEY) || "[]";
  } catch {
    return "[]";
  }
}

const getServerSnapshot = () => "[]";

function subscribe(callback) {
  listeners.add(callback);
  const onStorage = (event) => {
    if (event.key === KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

const notify = () => listeners.forEach((listener) => listener());

function write(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, COMPARE_MAX)));
  } catch {
    // Storage can be unavailable (private mode): the selection then lasts for the page view only.
  }
  showFullNotice(false);
  notify();
}

/** Says "the list is full" for a few seconds; the compare bar shows it. */
function showFullNotice(on) {
  clearTimeout(noticeTimer);
  fullNotice = on;
  if (on) {
    noticeTimer = setTimeout(() => {
      fullNotice = false;
      notify();
    }, 5000);
  }
}

/** Add the project, or remove it if it is already picked. Returns false when the list is full. */
export function toggleCompare({ slug, name }) {
  const list = parse(getSnapshot());
  if (list.some((item) => item.slug === slug)) {
    write(list.filter((item) => item.slug !== slug));
    return true;
  }
  if (list.length >= COMPARE_MAX) {
    showFullNotice(true);
    notify();
    return false;
  }
  write([...list, { slug, name }]);
  return true;
}

export function removeFromCompare(slug) {
  write(parse(getSnapshot()).filter((item) => item.slug !== slug));
}

/** Replace the whole selection (the /compare page does this to match its address). */
export function setCompare(items) {
  const next = JSON.stringify(parse(JSON.stringify(items)));
  if (next !== JSON.stringify(parse(getSnapshot()))) write(JSON.parse(next));
}

export function clearCompare() {
  write([]);
}

export function useCompare() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parse(raw), [raw]);
}

export function useCompareFull() {
  return useSyncExternalStore(
    subscribe,
    () => fullNotice,
    () => false,
  );
}
