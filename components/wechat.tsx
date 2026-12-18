"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import wechat from "@/public/wechat.svg";
import qr from "@/public/wechat-qr.svg";
import { CopyButton } from "./copy-button";
import { PixelIcon } from "./pixel-icon";

export function WeChat({ id }: { id: string }) {
  const t = useTranslations("contact");
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const logo = (
    <Image className="wechat-logo" alt="" src={wechat} width={18} height={18} />
  );
  return (
    <>
      <button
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
        {logo}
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
            {logo}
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
