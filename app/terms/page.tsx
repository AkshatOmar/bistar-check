import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <StaticPage eyebrow="Terms" title="Terms of use">
      <p>
        By using {site.name} you agree to these terms. {site.disclaimer}
      </p>
      <h2>Reports</h2>
      <ul>
        <li>Only report what you personally saw or experienced, with the correct date.</li>
        <li>Do not post false, misleading or revenge reports, personal data, or exact private addresses.</li>
        <li>Reports are moderated; we may edit for personal data, reject, or remove reports at our discretion.</li>
        <li>By submitting a photo you confirm you took it or have the right to share it.</li>
      </ul>
      <h2>Owners and disputes</h2>
      <ul>
        <li>Owners may dispute a report or submit treatment proof for a Treated / Resolved badge.</li>
        <li>Resolution is free and based on proof review. We never charge to remove reports.</li>
        <li>Submitting forged proof may lead to the dispute being rejected and noted.</li>
      </ul>
      <h2>Liability</h2>
      <p>
        {site.name} is a community reporting tool, not an inspection or certification service.
        Decisions about renting or staying somewhere are yours; always inspect the place
        yourself. To the extent permitted by law, we are not liable for decisions made based on
        user-submitted reports.
      </p>
    </StaticPage>
  );
}
