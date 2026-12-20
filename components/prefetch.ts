function network() {
  return (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
}

export function canPrefetch() {
  const connection = network();
  return !connection?.saveData && !connection?.effectiveType?.includes("2g");
}

// Track visits only for this document. Next owns the route data and expiry.
const visitedHomes = new Set<string>();

export function markHomeVisited(locale: string) {
  visitedHomes.add(locale);
}

export function canPrepareReturn(locale: string) {
  return visitedHomes.has(locale) && canPrefetch() && !document.hidden;
}

// Even a reported 4G connection can have a slow route to this site.
// Give the document, scripts and eager images three seconds to finish.
// After a slow start even a hover or touch can race the actual navigation.
export function canWarmRoute() {
  if (
    !canPrefetch() ||
    document.hidden ||
    document.querySelector("[data-route-pending]")
  )
    return false;
  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  return (
    network()?.effectiveType !== "3g" &&
    navigation?.loadEventEnd > 0 &&
    navigation.loadEventEnd <= 3000
  );
}

// Wait for the koi and the page load, with a fallback for a failed worker.
export function schedulePrefetch(run: () => void) {
  if (!canPrefetch()) return () => {};
  const canvas = document.querySelector(".koi-figure canvas, .pond canvas");
  let timer: number;
  function cancel() {
    window.removeEventListener("load", schedule);
    canvas?.removeEventListener("koi:paint", schedule);
    clearTimeout(timer);
  }
  function prepare() {
    cancel();
    if (canWarmRoute()) run();
  }
  function schedule() {
    cancel();
    if (document.readyState === "complete")
      timer = window.setTimeout(prepare, 300);
    else window.addEventListener("load", schedule, { once: true });
  }
  if (canvas && !canvas.hasAttribute("data-painted")) {
    canvas.addEventListener("koi:paint", schedule, { once: true });
    timer = window.setTimeout(schedule, 2500);
  } else {
    schedule();
  }
  return cancel;
}
