"use client";

// Shortlisted project slugs, kept in the visitor's browser (no account needed).
import { useMemo, useSyncExternalStore } from "react";

const KEY = "bainama:shortlist";
const listeners = new Set();

function parse(raw) {
  try {
    const value = JSON.parse(raw || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string").slice(0, 100) : [];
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

function getServerSnapshot() {
  return "[]";
}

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

function write(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage can be unavailable (private mode); the shortlist then lasts for the page view only.
  }
  listeners.forEach((listener) => listener());
}

export function toggleShortlist(slug) {
  const list = parse(getSnapshot());
  write(list.includes(slug) ? list.filter((item) => item !== slug) : [slug, ...list]);
}

export function removeFromShortlist(slug) {
  write(parse(getSnapshot()).filter((item) => item !== slug));
}

export function clearShortlist() {
  write([]);
}

export function useShortlist() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parse(raw), [raw]);
}
