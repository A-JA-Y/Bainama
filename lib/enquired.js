"use client";

// Remembers, in the visitor's browser, that they have sent an enquiry, so the popup stops asking.
import { useSyncExternalStore } from "react";

const KEY = "bainama:enquired";
const listeners = new Set();
// Storage can be unavailable (private mode): this then holds until the page is reloaded.
let enquired = false;

function getSnapshot() {
  if (enquired) return true;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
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

export function markEnquired() {
  enquired = true;
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // See above.
  }
  listeners.forEach((listener) => listener());
}

export function useEnquired() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
