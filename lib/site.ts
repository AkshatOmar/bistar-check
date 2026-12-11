/**
 * Central site identity. Rename the product here (one place) —
 * name is a working name, not yet finally confirmed.
 */
export const site = {
  name: "BistarCheck",
  tagline: "Shift karne se pehle, bistar check karo.",
  headline: "Check before you shift.",
  description:
    "Bed-bug reports for PGs, hostels, societies and rented places in Greater Noida — reported by tenants, dated, and moderated before they go public.",
  city: "Greater Noida",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  disclaimer:
    "Reports are submitted by users and are not independently verified. Check the place yourself before deciding.",
} as const;
