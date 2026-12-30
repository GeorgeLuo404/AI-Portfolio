import { useTranslations } from "next-intl";
import { useRef } from "react";
import { PixelIcon } from "@/components/ui/pixel-icon";

export function ResetChat({
  busy,
  reset,
}: {
  busy: boolean;
  reset: () => void;
}) {
  const t = useTranslations("chat");
  const dialog = useRef<HTMLDialogElement>(null);

  function confirm() {
    dialog.current?.close();
    reset();
  }

  return (
    <>
      <button
        type="button"
        className="-mr-3 ml-1 grid size-11 place-items-center text-signal-text hover:bg-panel disabled:opacity-40"
        aria-label={t("reset")}
        title={t("reset")}
        aria-haspopup="dialog"
        disabled={busy}
        onClick={() => dialog.current?.showModal()}
      >
        <PixelIcon name="reset" size={18} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="reset-title"
        aria-describedby="reset-detail"
        className="m-auto w-[min(360px,calc(100vw-44px))] border border-signal bg-bg p-5 text-fg tracking-normal normal-case shadow-[6px_6px_var(--signal)] backdrop:bg-black/55"
      >
        <h2 id="reset-title" className="text-lg font-semibold">
          {t("resetTitle")}
        </h2>
        <p
          id="reset-detail"
          className="my-4 text-sm leading-relaxed text-balance"
        >
          {t("resetDetail")}
        </p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="btn btn-line max-sm:h-11"
            onClick={() => dialog.current?.close()}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className="btn btn-signal max-sm:h-11"
            onClick={confirm}
          >
            {t("reset")}
          </button>
        </div>
      </dialog>
    </>
  );
}
