import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <StaticPage eyebrow="About" title={`What is ${site.name}?`}>
      <p>
        {site.name} is a community bed-bug report registry for {site.city}. Students and tenants
        report PGs, hostels, societies and rented places where they found bed bugs; others check
        those reports <strong>before</strong> paying a deposit and shifting.
      </p>
      <h2>How it stays trustworthy</h2>
      <ul>
        <li>Every report is dated and reviewed by a moderator before it goes public.</li>
        <li>Statuses are computed from report dates — old reports fade to “Old report” after 90 days.</li>
        <li>Owners can submit treatment proof and earn a Treated / Resolved badge. Free, never paid.</li>
        <li>Reporter identity is never shown publicly; photo location data is stripped before upload.</li>
        <li>Private homes are shown at sector/block level only — never exact addresses.</li>
      </ul>
      <h2>What it is not</h2>
      <p>
        {site.disclaimer} A place with no reports is not certified clean, and a reported place
        may already be treated. Use {site.name} as one check among many — and always inspect
        the room yourself.
      </p>
    </StaticPage>
  );
}
