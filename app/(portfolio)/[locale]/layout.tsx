import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { ChatProvider } from "@/components/chat/chat-provider";
import { Header } from "@/components/header";
import { ThemeScript } from "@/components/theme-script";
import { getContent } from "@/content";
import { alternates } from "@/i18n/alternates";
import { htmlLang, routing } from "@/i18n/routing";
import { chatEnabled } from "@/lib/chat/config";
import icon from "@/public/icon.svg";
import appleIcon from "../../apple-icon.png";
import "../../globals.css";

// Self-hosted, so no visitor's browser fetches fonts from another host. The
// grid depends on Archivo's exact metrics (see design/README.md).
const archivo = localFont({
  src: "../../fonts/archivo-latin-wght.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  // Keep the measured fallback for this visit if Archivo misses first paint.
  display: "optional",
  adjustFontFallback: false,
  fallback: ["Archivo Metrics"],
});

// The ASCII art needs a monospace font while this one loads, so no
// Arial-based fallback: the stack falls through to the system's monospace.
const jetbrainsMono = localFont({
  src: "../../fonts/jetbrains-mono-latin-wght.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  // Let CSS and the headline font start first. The koi can draw in system monospace.
  preload: false,
  adjustFontFallback: false,
});

const chineseHeading = localFont({
  src: "../../fonts/noto-sans-sc-headings.woff2",
  weight: "900",
  variable: "--font-zh-heading",
  preload: false,
  adjustFontFallback: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    alternates: alternates(),
    icons: {
      icon: { url: icon.src, type: "image/svg+xml", sizes: "32x32" },
      apple: { url: appleIcon.src, type: "image/png", sizes: "180x180" },
    },
    title: t("title"),
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // These sections need only their interactive controls translated on the
  // client. Leave server-rendered headings and copy out of route payloads.
  const {
    meta: _meta,
    hero: _hero,
    skills: _skills,
    footer: _footer,
    work: { gallery, showShot, prevShot, nextShot, retryZoom, close },
    experience: { used, courses },
    contact: { wechat, scan, copyId, copiedId, close: closeWeChat },
    ...clientMessages
  } = await getMessages({ locale });
  return (
    <html
      lang={htmlLang[locale]}
      className={`${archivo.variable} ${jetbrainsMono.variable} ${locale === "zh" ? chineseHeading.variable : ""}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <NextIntlClientProvider
          messages={{
            ...clientMessages,
            work: { gallery, showShot, prevShot, nextShot, retryZoom, close },
            experience: { used, courses },
            contact: { wechat, scan, copyId, copiedId, close: closeWeChat },
          }}
        >
          <ChatProvider
            enabled={chatEnabled()}
            email={getContent(locale).contact.email}
          >
            <div className="page">
              <Header />
              {children}
            </div>
          </ChatProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
