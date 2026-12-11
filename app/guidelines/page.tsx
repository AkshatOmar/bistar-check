import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";

export const metadata: Metadata = { title: "Reporting guidelines" };

export default function GuidelinesPage() {
  return (
    <StaticPage eyebrow="Guidelines" title="Reporting guidelines">
      <h2>Before you shift: 5-minute room check</h2>
      <ul>
        <li>Pull back the bedsheet and check mattress seams and corners for live bugs, shed skins, or dark rust-like spots.</li>
        <li>Check bed-frame joints, headboard edges and nearby wall cracks with your phone torch.</li>
        <li>Ask current tenants directly: “Khatmal ki problem hai kya?” Watch the reaction.</li>
        <li>Check the place here, and note the date of the latest report.</li>
      </ul>
      <h2>Writing a report that gets approved</h2>
      <ul>
        <li>Be specific: where you saw them (mattress seam, bed frame), since when, bites or only bugs.</li>
        <li>Add a photo if you can — it makes the report much stronger. Location data is stripped automatically.</li>
        <li>Use the correct date you saw them. Reports are dated, and freshness matters.</li>
        <li>Do not include names, phone numbers, room numbers of individuals, or exact private house addresses.</li>
      </ul>
      <h2>What gets rejected</h2>
      <ul>
        <li>Revenge posts with no detail, or reports about a place you never visited/stayed at without saying so.</li>
        <li>Duplicates of your own recent report for the same place.</li>
        <li>Abusive language or personal data.</li>
      </ul>
      <h2>For owners</h2>
      <p>
        If your place is reported, treat it and submit the pest-control bill via the “Owner?
        Dispute / mark treated” link on the place page. After review, the place shows Treated /
        Resolved with the treatment date. Old reports remain in the history — that transparency
        is what makes the green badge worth something.
      </p>
    </StaticPage>
  );
}
