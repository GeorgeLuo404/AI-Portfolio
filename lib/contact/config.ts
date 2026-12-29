import "server-only";
import { z } from "zod";
import { contact } from "@/content/contact";
import { contactLinks } from "./links";

export function getContactLinks() {
  return contactLinks(contact, Boolean(contactConfig()));
}

export function contactConfig() {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = z.email().safeParse(process.env.CONTACT_FROM_EMAIL?.trim());
  return key && from.success
    ? { key, from: from.data, to: contact.email }
    : null;
}
