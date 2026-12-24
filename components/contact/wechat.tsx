"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { WeChatMark } from "@/components/ui/interface-icons";
import { PixelIcon } from "@/components/ui/pixel-icon";
import qr from "@/public/wechat-qr.svg";

export function WeChat({ id }: { id: string }) {
  const t = useTranslations("contact");
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [nearby, setNearby] = useState(false);

  // The QR image inside the closed dialog has no visible layout box.
  useEffect(() => {
    if (!trigger.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearby(true);
        observer.disconnect();
      },
      { rootMargin: "400px" },
    );
    observer.observe(trigger.current);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="wechat-panel"
        className="btn btn-line max-sm:h-11"
        onClick={() => {
          ref.current?.showModal();
          setOpen(true);
        }}
      >
        <WeChatMark />
        {t("wechat")}
      </button>
      <dialog
        ref={ref}
        id="wechat-panel"
        className="wechat-panel"
        aria-labelledby="wechat-title"
        aria-describedby="wechat-scan"
        onClose={() => setOpen(false)}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="wechat-head">
          <h3 id="wechat-title">
            <WeChatMark />
            {t("wechat")}
          </h3>
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => ref.current?.close()}
          >
            <PixelIcon name="close" size={14} />
          </button>
        </div>
        <div className="wechat-body">
          <p id="wechat-scan">{t("scan")}</p>
          <Image
            className="wechat-qr"
            alt={t("wechat")}
            width={245}
            height={245}
            src={qr}
            loading={nearby || open ? "eager" : "lazy"}
          />
          <div className="wechat-id">
            <code>{id}</code>
            {open && (
              <CopyButton
                value={id}
                label={t("copyId")}
                done={t("copiedId")}
                className="btn btn-signal"
              />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
