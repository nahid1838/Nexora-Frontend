import { useSyncExternalStore } from "react";

const key = "nexora:compare";
const changed = "nexora-comparison-change";

function subscribe(notify: () => void) {
  window.addEventListener(changed, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(changed, notify);
    window.removeEventListener("storage", notify);
  };
}

function read() {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function comparisonIds(value: string) {
  return [...new Set(value.split(",").filter(id => /^[a-f0-9]{24}$/.test(id)))].slice(0, 3);
}

export function useComparison() {
  const saved = useSyncExternalStore(subscribe, read, () => "");
  return comparisonIds(saved);
}

export function toggleComparison(id: string) {
  const ids = comparisonIds(read());
  if (!ids.includes(id) && ids.length >= 3) return "Compare up to three products. Remove one first.";
  const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
  try {
    localStorage.setItem(key, next.join(","));
    window.dispatchEvent(new Event(changed));
    return "";
  } catch {
    return "Allow browser storage to compare products.";
  }
}
