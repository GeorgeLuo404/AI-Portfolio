"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { PixelIcon } from "@/components/ui/pixel-icon";

type Status = "ready" | "sending" | "sent" | "invalid" | "busy" | "error";

export function ContactForm({ email }: { email: string }) {
  const t = useTranslations("emailForm");
  const [status, setStatus] = useState<Status>("ready");
  const key = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const pending = status === "sending";
  function edited() {
    key.current = null;
    setStatus("ready");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (!String(fields.name).trim() || !String(fields.message).trim()) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    try {
      // Reuse the request ID if a connection drops after Resend accepts it.
      key.current ??= crypto.randomUUID();
      const result = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        body: JSON.stringify({ ...fields, id: key.current }),
        signal: AbortSignal.timeout(15000),
      });
      if (result.status === 200) {
        form.reset();
        key.current = null;
        setStatus("sent");
      } else if (result.status === 429) setStatus("busy");
      else if (result.status === 400) setStatus("invalid");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      id="write"
      className="letter"
      aria-labelledby="mail-title"
      method="post"
      action="/api/contact"
      onSubmit={submit}
      onInput={edited}
    >
      <header>
        <h2 id="mail-title">{t("title")}</h2>
        <a href={`mailto:${email}`}>{email}</a>
      </header>
      <fieldset disabled={!ready || pending} className="min-w-0">
        <input name="website" hidden tabIndex={-1} autoComplete="off" />
        <label>
          <span>{t("name")}</span>
          <input
            name="name"
            autoComplete="name"
            maxLength={80}
            required
            placeholder={t("nameHint")}
          />
        </label>
        <label>
          <span>{t("email")}</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={160}
            required
            placeholder={t("emailHint")}
          />
        </label>
        <label>
          <span>{t("message")}</span>
          <textarea
            name="message"
            rows={4}
            maxLength={1200}
            required
            placeholder={t("messageHint")}
          />
        </label>
        <div className="letter-end">
          <output className="text-[14px] text-muted">{t(status)}</output>
          <button type="submit" className="btn btn-signal">
            {t("send")}
            <PixelIcon name="send" size={16} />
          </button>
        </div>
      </fieldset>
    </form>
  );
}
