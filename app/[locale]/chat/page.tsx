import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ChatView } from "@/components/chat/chat-view";
import { getContent } from "@/content";
import { alternates } from "@/i18n/alternates";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { chatActions } from "@/lib/chat/actions";
import { chatEnabled } from "@/lib/chat/config";
import { getContactLinks } from "@/lib/contact/config";

// The AI twin's own page. A page rather than a pop-up, so phones scroll it
// like any other page, the back button leaves it, and only this route
// imports the AI SDK. Questions asked elsewhere arrive through the tab's storage.

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/chat">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "chat" });
  const meta = await getTranslations({ locale, namespace: "meta" });
  return {
    title: `${t("title")} · ${meta("title")}`,
    alternates: alternates("/chat"),
    robots: { index: false },
  };
}

export default async function ChatPage({
  params,
}: PageProps<"/[locale]/chat">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const twin = await getTranslations("twin");
  const t = await getTranslations("chat");
  const { contact, projects } = getContent(locale);
  const email = contact.email;
  const destinations = getContactLinks();
  // The twin's replies may link to these, and to the home page's sections.
  const links = [
    contact.github,
    destinations.repositories,
    contact.linkedin,
    contact.resume,
    ...projects.flatMap((project) => [
      project.links.live,
      project.links.source,
      project.links.mobile,
    ]),
  ].filter((link): link is string => !!link && /^https?:\/\//.test(link));
  if (destinations.email === "#write") links.push("/#write");
  return (
    <main className="frame twin-page">
      {chatEnabled() ? (
        <ChatView
          links={links}
          email={email}
          actions={chatActions({ contact, projects }, locale, destinations)}
        />
      ) : (
        <div className="flex flex-col gap-3 px-4 py-6">
          <p className="text-muted">{twin("resting")}</p>
          <p className="text-[14px] text-muted">
            {twin("offNote")}{" "}
            <a
              href={`mailto:${email}`}
              className="text-signal-text underline underline-offset-2"
            >
              {email}
            </a>
          </p>
          <Link
            href="/"
            className="text-signal-text underline underline-offset-2"
          >
            {t("back")}
          </Link>
        </div>
      )}
    </main>
  );
}
