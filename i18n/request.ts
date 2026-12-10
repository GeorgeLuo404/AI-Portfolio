import { locale as getRootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import en from "@/messages/en.json";
import zh from "@/messages/zh.json";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: override }) => {
  const requested = override ?? (await getRootLocale());
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const messages: typeof en = locale === "zh" ? zh : en;
  return { locale, messages };
});
