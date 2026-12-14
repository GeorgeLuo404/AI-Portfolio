import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ChatShortcut } from "@/components/chat/ask-link";
import { Footer } from "@/components/footer";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Skills } from "@/components/sections/skills";
import { Work } from "@/components/sections/work";
import { routing } from "@/i18n/routing";
import { chatEnabled } from "@/lib/chat/config";

// The home page: every section from docs/DESIGN.md, in order, and the
// footer. The header comes from the layout.
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const showChatShortcut = chatEnabled();
  const t = await getTranslations("header");
  return (
    <>
      {showChatShortcut && <ChatShortcut label={t("ask")} />}
      <main>
        <Hero />
        <Skills />
        <Work />
        <Experience />
        <Experience education />
        <Contact />
      </main>
      <Footer hasChatShortcut={showChatShortcut} />
    </>
  );
}
