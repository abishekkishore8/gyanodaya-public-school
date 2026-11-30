"use client";

import { useSiteContent } from "@/context/SiteContentContext";
import { SITE_URL } from "@/data/site";

/** Logo used in the structured data (the same image the root layout uses as the favicon). */
const LOGO_URL =
  "https://pub-74c5e2ce3a764141b0133fe743720d83.r2.dev/website-assets/1789412778814-gps_logo-removebg-preview.png";

/**
 * Search-engine structured data describing the school.
 *
 * Rendered from the site document rather than the root layout so the phone
 * number and email follow Admin → Site settings like the rest of the site.
 */
export default function SchoolJsonLd() {
  const { contact } = useSiteContent();

  const data = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Gyanodaya Public School",
    alternateName: "GPS Bagodar",
    url: SITE_URL,
    logo: LOGO_URL,
    description: "Premier CBSE co-educational institution in Bagodar, Giridih, Jharkhand.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Main Road, Bagodar",
      addressLocality: "Bagodar",
      addressRegion: "Jharkhand",
      postalCode: "825322",
      addressCountry: "IN",
    },
    telephone: contact.phone,
    email: contact.email,
    sameAs: ["https://www.facebook.com/GPSBagodar/"],
  };

  return (
    <script
      type="application/ld+json"
      // Escape `<` so an admin-entered value can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
