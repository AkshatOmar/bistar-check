import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <StaticPage eyebrow="Privacy" title="Privacy policy">
      <p>
        {site.name} collects the minimum needed to run a moderated report registry. This page
        explains what is stored and what is shown publicly. It is a plain-language summary, not
        legal advice.
      </p>
      <h2>What we store</h2>
      <ul>
        <li><strong>Account:</strong> your Google sign-in identity (name/email) via Supabase Auth, needed to submit reports and prevent spam.</li>
        <li><strong>Reports:</strong> place, date seen, severity, description, room type, and any photos you upload.</li>
        <li><strong>Disputes:</strong> claimant name, role, contact email, message and treatment proof.</li>
      </ul>
      <h2>What is public</h2>
      <ul>
        <li>Approved reports show only: place, date, severity, description, room type and approved photos. <strong>Your name and email are never shown.</strong></li>
        <li>Dispute contact emails and proof files are never public; only moderators see them.</li>
        <li>Private homes are shown at sector/block level with fuzzed map pins.</li>
      </ul>
      <h2>Photos</h2>
      <p>
        Photos are compressed and stripped of EXIF/GPS location data in your browser before
        upload, stored in a private bucket, and shown only after moderator approval via
        short-lived signed links.
      </p>
      <h2>Removal</h2>
      <p>
        To remove your report or account data, or to flag an error about a place, use the
        dispute/error link on the place page. Genuine errors are fixed or removed promptly.
      </p>
    </StaticPage>
  );
}
