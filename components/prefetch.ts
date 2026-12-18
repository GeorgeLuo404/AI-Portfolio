// Let the koi claim the connection first. Bound the wait if the worker
// cannot start. Explicit navigation never waits for this idle preparation.
export function schedulePrefetch(run: () => void) {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (connection?.saveData || connection?.effectiveType?.includes("2g"))
    return () => {};
  const canvas = document.querySelector(".koi-figure canvas, .pond canvas");
  let timer: number;
  function cancel() {
    canvas?.removeEventListener("koi:paint", schedule);
    clearTimeout(timer);
  }
  function prepare() {
    cancel();
    if (!document.querySelector("[data-route-pending]")) run();
  }
  function schedule() {
    cancel();
    timer = window.setTimeout(prepare, 300);
  }
  if (canvas && !canvas.hasAttribute("data-painted")) {
    canvas.addEventListener("koi:paint", schedule, { once: true });
    timer = window.setTimeout(prepare, 2500);
  } else {
    schedule();
  }
  return cancel;
}
