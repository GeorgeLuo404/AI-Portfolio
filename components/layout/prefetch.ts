import { useSyncExternalStore } from "react";

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

function network() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

export function canPrefetch() {
  const connection = network();
  return !connection?.saveData && !connection?.effectiveType?.includes("2g");
}

function subscribe(update: () => void) {
  const connection = network();
  connection?.addEventListener("change", update);
  return () => connection?.removeEventListener("change", update);
}

// Let Next schedule visible links, including when the connection recovers.
export function useCanPrefetch() {
  return useSyncExternalStore(subscribe, canPrefetch, () => false);
}
