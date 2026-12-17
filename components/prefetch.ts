// Give hydration a head start without waiting for images or window.load.
export function schedulePrefetch(run: () => void) {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (connection?.saveData || connection?.effectiveType?.includes("2g"))
    return () => {};
  const timer = window.setTimeout(() => {
    if (!document.querySelector("[data-route-pending]")) run();
  }, 300);
  return () => clearTimeout(timer);
}
