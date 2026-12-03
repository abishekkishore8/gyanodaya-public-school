/** Helpers shared by the four public online forms. */

import type { FormSubmissionType } from "@/types/site";

/** Reference-number prefix for each submission type. */
const REFERENCE_PREFIXES: Record<FormSubmissionType | "admissionEnquiry", string> = {
  admission: "GPS-ADM",
  enquiry: "GPS-ENQ",
  visit: "GPS-VISIT",
  prospectus: "GPS-DOC",
  admissionEnquiry: "GPS-ADM-ENQ",
};

/** Marks, under `details.Source`, a submission that came from the admission enquiry modal. */
export const ADMISSION_ENQUIRY_SOURCE = "Admission Enquiry Modal";

/** `details` labels shared by the enquiry modal, the server's checks and the admin panel. */
export const ENQUIRY_LABELS = {
  dob: "Date of Birth",
  fatherName: "Father's Name",
  motherName: "Mother's Name",
  address: "Address",
} as const;

/** Today's date in India as `YYYY-MM-DD`, whatever the clock zone of the browser or server. */
export function todayInIndia(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/** True for a real `YYYY-MM-DD` calendar date, from 1900 up to today in India. */
export function isValidBirthDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00Z`);
  // JavaScript rolls 31 February over to March, so check it survives a round trip.
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;

  return value >= "1900-01-01" && value <= todayInIndia();
}

/** No 0/O or 1/I, so a reference can be read out over the phone. 32 characters, so a byte maps evenly. */
const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** Six random characters: about a billion combinations. */
export function randomReferenceSuffix(): string {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length],
  ).join("");
}

/** Generates a reference number from today's date and a random part, e.g. `GPS-ADM-261203-7K4PQ2`. */
export function createReferenceId(kind: keyof typeof REFERENCE_PREFIXES): string {
  const day = todayInIndia().slice(2).replaceAll("-", "");
  return `${REFERENCE_PREFIXES[kind]}-${day}-${randomReferenceSuffix()}`;
}

/** Date and time in India, whatever clock zone the server or browser uses. */
export function formatSubmittedAt(date: Date = new Date()): string {
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

/** Reads a trimmed string field from a submitted form, falling back to `fallback`. */
export function readField(formData: FormData, name: string, fallback = ""): string {
  const value = formData.get(name);
  return value === null ? fallback : String(value).trim();
}

/** Classes XI and XII pick a stream; lower classes do not. */
export function streamSuffixFor(grade: string, stream: string): string {
  return grade.includes("XI") || grade.includes("XII") ? ` (${stream})` : "";
}
