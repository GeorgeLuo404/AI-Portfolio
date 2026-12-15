// Leave the initial page and its visible assets first in the network queue.
export function afterLoad(run: () => void) {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (connection?.saveData || connection?.effectiveType?.includes("2g"))
    return () => {};
  let timer: number;
  function schedule() {
    timer = window.setTimeout(() => {
      // An immediate click may already be fetching the destination.
      if (!document.querySelector("[data-route-pending]")) run();
    }, 300);
  }
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    window.removeEventListener("load", schedule);
    clearTimeout(timer);
  };
}
