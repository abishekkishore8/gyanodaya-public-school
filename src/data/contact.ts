/**
 * Default school contact details. Seed and fallback only — the live values come
 * from the `contact` part of the site document, maintained under Admin → Site
 * settings, and every phone number, WhatsApp link and email on the public site
 * reads from there.
 */

import type { ContactContent } from "@/types/site";

export const INITIAL_CONTACT: ContactContent = {
  phone: "+91 94313 77488",
  altPhone: "",
  whatsapp: "",
  email: "info@gpsbagodar.edu.in",
  admissionsEmail: "admissions@gpsbagodar.edu.in",
  address: "Bagodar, Giridih District – 825322, Jharkhand, India",
  officeHours: "Monday to Saturday, 8:00 am – 3:00 pm",
  mapEmbedUrl: "https://www.google.com/maps?q=Bagodar,%20Giridih,%20Jharkhand&output=embed",
};

/** `tel:` form of a displayed phone number. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

/** The WhatsApp number to show: its own field, or the main phone when blank. */
export function whatsappNumber(contact: ContactContent): string {
  return contact.whatsapp.trim() || contact.phone;
}

/** `wa.me` link for a displayed phone number (wa.me wants digits only). */
export function whatsappHref(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

/** The email shown on the admission helpline, or the main email when blank. */
export function admissionsEmail(contact: ContactContent): string {
  return contact.admissionsEmail.trim() || contact.email;
}
