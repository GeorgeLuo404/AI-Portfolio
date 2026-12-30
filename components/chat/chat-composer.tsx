import { useTranslations } from "next-intl";
import {
  type FormEvent,
  type KeyboardEvent,
  type Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { MAX_QUESTION } from "@/lib/chat/shared";

export function ChatComposer({
  ref,
  busy,
  ask,
  stop,
}: {
  ref: Ref<HTMLFormElement>;
  busy: boolean;
  ask: (question: string) => void;
  stop: () => void;
}) {
  const t = useTranslations("chat");
  const twin = useTranslations("twin");
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) {
      stop();
      return;
    }
    ask(draft.trim() || twin("placeholder"));
    setDraft("");
  }

  // Enter sends and Shift+Enter starts a new line, but not mid-way through
  // an input method's composition, such as picking Chinese characters. On
  // touch screens Return starts a new line, and the Send button sends.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  // The box grows with its text, up to a third of the screen, then scrolls.
  // biome-ignore lint/correctness/useExhaustiveDependencies: resize whenever the text changes.
  useEffect(() => {
    const box = input.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
  }, [draft]);

  return (
    <form
      ref={ref}
      onReset={() => {
        setDraft("");
        input.current?.focus();
      }}
      onSubmit={submit}
      className="ask-form"
    >
      <label className="chat-field grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-terminal leading-[1.4] font-medium">
        <span aria-hidden="true" className="text-signal-text">
          &gt;
        </span>
        <textarea
          id="chat-question"
          ref={input}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={MAX_QUESTION}
          aria-label={t("question")}
          placeholder={twin("placeholder")}
          className="peer col-start-2 row-start-1 w-full min-w-0 bg-transparent font-sans outline-none placeholder:text-transparent"
        />
        {!draft && (
          <span
            aria-hidden="true"
            className="pointer-events-none col-start-2 row-start-1 font-sans text-muted peer-focus:invisible"
          >
            {twin("placeholder")}
            <span className="ml-2 inline-block h-4 w-2 align-middle bg-signal motion-safe:animate-[blink_1.1s_steps(1)_infinite]" />
          </span>
        )}
      </label>
      <button
        type="submit"
        className="btn btn-signal px-0"
        aria-label={busy ? t("stop") : t("send")}
      >
        <PixelIcon name={busy ? "close" : "send"} size={18} />
      </button>
    </form>
  );
}
