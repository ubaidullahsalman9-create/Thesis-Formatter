import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { UiucChecklist } from "@/components/UiucChecklist";

export const metadata: Metadata = {
  title: {
    absolute: "UIUC Thesis & Dissertation Formatter | ThesisAlign",
  },
  description:
    "Format your UIUC thesis or dissertation in Word. Check updated Illinois Graduate College requirements for margins, headings, spacing, and page numbering.",
  alternates: { canonical: "/thesis-formatting/uiuc/" },
  openGraph: {
    title: "UIUC Thesis & Dissertation Formatter | ThesisAlign",
    description:
      "Format your UIUC thesis or dissertation in Microsoft Word (.docx) using the Spring 2026 revised Illinois Graduate College guidelines.",
    url: `${SITE_CONFIG.baseUrl}/thesis-formatting/uiuc/`,
    siteName: SITE_CONFIG.brandName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "UIUC Thesis & Dissertation Formatter | ThesisAlign",
    description:
      "Format your UIUC thesis or dissertation in Microsoft Word (.docx) using the Spring 2026 revised Illinois Graduate College guidelines.",
  },
};

const UIUC_FAQS = [
  {
    q: "What are the current UIUC thesis formatting requirements?",
    a: "Under the Illinois Graduate College's revised requirements, manuscripts must have at least 1-inch margins, consistent 10–12 pt legible body text, left-aligned body paragraphs (no full justification), consistent 1.5x–2.0x body line spacing, continuous Arabic page numbering starting on the Abstract, Heading 1 for the Title only, and Heading 2 for chapters.",
  },
  {
    q: "What changed in UIUC thesis formatting in Spring 2026?",
    a: "Starting in Spring 2026, UIUC removed Roman numeral preliminary numbering, moved to continuous Arabic numbering from Abstract onward, updated title-page capitalization to title case, reserved Heading 1 for the document title, restricted the TOC to chapter and first-level headings, prohibited Lists of Figures/Tables without an exception, and prohibited full justification.",
  },
  {
    q: "Does UIUC still require Roman numeral page numbering?",
    a: "No. Roman numerals were eliminated in the Spring 2026 revision. All numbered pages use continuous Arabic numerals.",
  },
  {
    q: "What page number should the abstract begin with?",
    a: "If you do not include a Copyright Page, the Abstract begins on Arabic page 2 (with the Title Page unnumbered). If you include an unnumbered Copyright Page before the Title Page, the Abstract begins on Arabic page 3.",
  },
  {
    q: "Should page numbering restart in Chapter 1?",
    a: "No. Page numbering continues sequentially from the front matter into Chapter 1 and through References and Appendices.",
  },
  {
    q: "What margins are required for an Illinois thesis?",
    a: "All margins must be at least 1 inch on all four sides, and the Title Page requires 1-inch margins on all sides.",
  },
  {
    q: "Which font sizes are accepted?",
    a: "Body text and front matter must use a consistent, legible 10–12 pt font (no script or decorative fonts). Title-page text must be 10 pt or 12 pt. Footnotes, references, and appendices may use smaller fonts down to 7 pt.",
  },
  {
    q: "Can I use justified text in a UIUC dissertation?",
    a: "No. Under the revised Spring 2026 guidelines, body text must be left-aligned and full justification is not accepted.",
  },
  {
    q: "Which Word heading styles should I use?",
    a: "Use Heading 1 only for the Thesis/Dissertation Title on the Title Page, Heading 2 for chapter-level headings (Abstract, Acknowledgments, Table of Contents, Chapter titles, Bibliography, Appendices), and Heading 3 for first-level headings inside chapters.",
  },
  {
    q: "What goes into the UIUC Table of Contents?",
    a: "The Table of Contents includes only chapter-level (Heading 2) and first-level (Heading 3) headings that appear after the TOC—excluding the Copyright Page, Title Page, Abstract, Acknowledgments/Dedication, and the TOC itself.",
  },
  {
    q: "Are Lists of Figures and Tables allowed?",
    a: "No, unless you have discussed and received an exception from the Thesis Office in advance.",
  },
  {
    q: "Is the copyright page required?",
    a: "No. The Copyright Page is optional. When included, it appears first (before the Title Page) with no page number.",
  },
  {
    q: "Where can I download official UIUC Word templates?",
    a: "Official Master's, Doctoral, and Concentration DOCX templates are published on the Illinois Graduate College Format Requirements page at grad.illinois.edu.",
  },
  {
    q: "What is a tagged PDF?",
    a: "A tagged PDF includes structural tags (headings, reading order, table headers, and image alt text) so screen readers can navigate the document. In Word, export via File → Save As → PDF → More Options → Options → Document structure tags for accessibility.",
  },
  {
    q: "Does UIUC require final source files for deposit?",
    a: "According to the Graduate College's Digital Accessibility updates, beginning January 1, 2027 students will be required to upload a source file (such as Word or LaTeX files) along with their tagged PDF submission.",
  },
  {
    q: "Can ThesisAlign correct an existing Word thesis?",
    a: "Yes. ThesisAlign checks and updates margins, left alignment, line spacing, continuous Arabic PAGE fields, and Heading 1→2 chapter mapping directly inside your browser while leaving your research content intact.",
  },
  {
    q: "Will ThesisAlign alter my research or citations?",
    a: "No. Your writing, equations, tables, footnotes, and department-specific bibliography style remain untouched.",
  },
  {
    q: "Do I still need official Graduate College approval?",
    a: "Yes. ThesisAlign is independent software not affiliated with UIUC. All theses and dissertations must be deposited in IDEALS and approved by the Graduate College Thesis Office.",
  },
];

export default function UiucFormattingPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_CONFIG.baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Universities",
        item: `${SITE_CONFIG.baseUrl}/university-thesis-formatting/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "UIUC",
        item: `${SITE_CONFIG.baseUrl}/thesis-formatting/uiuc/`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: UIUC_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[#64748b]">
        <Link href="/" className="hover:text-[#0f172a]">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/university-thesis-formatting/" className="hover:text-[#0f172a]">Universities</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-[#0f172a]">UIUC</span>
      </nav>

      {/* A. Hero */}
      <section className="mt-5 border-b border-[#e2e8f0] pb-10">
        <div className="max-w-3xl">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            University of Illinois Urbana-Champaign Thesis &amp; Dissertation Formatter
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#334155]">
            Check and format your existing Microsoft Word (<code>.docx</code>)
            manuscript against the University of Illinois Graduate College&apos;s
            Spring 2026 revised formatting and accessibility requirements—privately on
            your device.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/thesis-formatter/?preset=uiuc&degree=masters"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
            >
              Format my UIUC thesis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/thesis-formatter/?preset=uiuc&degree=doctoral"
              className="inline-flex items-center gap-2 rounded-lg border border-[#4338ca] bg-[#eef2ff] px-4 py-2.5 text-sm font-semibold text-[#4338ca] transition-colors hover:bg-[#e0e7ff]"
            >
              Format my UIUC dissertation
            </Link>
            <Link
              href="/thesis-formatting-checker/?preset=uiuc"
              className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
            >
              Check my formatting
            </Link>
          </div>
        </div>
      </section>

      {/* B. Spring 2026 Revision Summary */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          What changed in UIUC thesis formatting (Spring 2026)
        </h2>
        <p className="mt-2 text-sm text-[#334155]">
          In Spring 2026, the Illinois Graduate College updated its formatting rules to
          improve digital accessibility and simplify document structure:
        </p>
        <div className="mt-4 grid gap-3 text-sm text-[#334155] sm:grid-cols-2">
          <div>• <strong>No Roman numerals:</strong> Continuous Arabic numbering throughout</div>
          <div>• <strong>Left-aligned body text:</strong> Full justification is no longer permitted</div>
          <div>• <strong>Revised headings:</strong> Heading 1 for Title only; Heading 2 for Chapters</div>
          <div>• <strong>Restricted TOC:</strong> Only chapter (H2) and first-level (H3) headings</div>
          <div>• <strong>No LOF/LOT:</strong> Lists of Figures/Tables disallowed without exception</div>
          <div>• <strong>Title case:</strong> Title-page elements updated from all-caps to title case</div>
        </div>
      </section>

      {/* C. Requirements Table */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a]">
          UIUC formatting requirements overview
        </h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold uppercase text-[#64748b]">
                <tr>
                  <th className="px-5 py-3">Element</th>
                  <th className="px-5 py-3">Spring 2026 Official Rule</th>
                  <th className="px-5 py-3">Formatter Default</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] text-[#334155]">
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Margins</th><td className="px-5 py-3">Minimum 1.0&quot; on all sides (1.0&quot; on Title Page)</td><td className="px-5 py-3 text-xs">1.0&quot; (preserves wider body margins)</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Body fonts</th><td className="px-5 py-3">10–12 pt legible non-script font (notes/refs/appendices down to 7 pt)</td><td className="px-5 py-3 text-xs">12 pt TNR only if out of range</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Title-page font</th><td className="px-5 py-3">10 pt or 12 pt; bold title only; title case</td><td className="px-5 py-3 text-xs">Validated without fabricating details</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Line spacing</th><td className="px-5 py-3">Consistent 1.5x–2.0x body; single allowed for quotes/notes/lists/refs/appendices</td><td className="px-5 py-3 text-xs">2.0x if inconsistent or out of range</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Alignment</th><td className="px-5 py-3">Left-aligned body text (full justification prohibited)</td><td className="px-5 py-3 text-xs">Left-aligned body paragraphs</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Page numbering</th><td className="px-5 py-3">Continuous Arabic; Abstract starts at 2 (or 3 with Copyright)</td><td className="px-5 py-3 text-xs">Centered footer PAGE field, no restart</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Heading styles</th><td className="px-5 py-3">H1 = Title only; H2 = Chapters/Major sections; H3 = Subheadings</td><td className="px-5 py-3 text-xs">Demotes non-title H1 → H2</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Table of Contents</th><td className="px-5 py-3">Only H2 &amp; H3 entries after TOC; excludes Abstract/Acknowledgments/TOC</td><td className="px-5 py-3 text-xs">Preserved; refresh in Word</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Lists of Figures/Tables</th><td className="px-5 py-3">Not allowed unless Thesis Office exception approved</td><td className="px-5 py-3 text-xs">Flagged for manual review</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Accessibility (Jan 2027)</th><td className="px-5 py-3">Alt text, table row/col headers, heading styles, tagged PDF &amp; source file</td><td className="px-5 py-3 text-xs">DOCX heading &amp; alt-text check</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* D & E: Master's vs Doctoral & Page Numbering */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">Master&apos;s vs. Doctoral</h2>
          <p className="mt-2 text-sm text-[#334155]">
            Master&apos;s title pages use &ldquo;Thesis&rdquo; and &ldquo;Adviser:&rdquo; / &ldquo;Advisers:&rdquo; / &ldquo;Master&apos;s Committee:&rdquo;. Doctoral title pages use &ldquo;Dissertation&rdquo; and &ldquo;Doctoral Committee:&rdquo; with the Chair first, Director of Research second, and spelled-out professorial titles (e.g., Professor, Associate Professor).
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">Continuous Arabic page numbering</h2>
          <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5 font-sans text-xs text-[#334155]">
            Without Copyright: Title Page (hidden) → Abstract (2) → TOC → Chapter 1 (continues sequentially) → References &amp; Appendices{"\n"}
            With Copyright: Copyright (unnumbered) → Title Page (hidden) → Abstract (3) → TOC → Chapter 1 (continues sequentially)
          </pre>
        </div>
      </section>

      {/* H: Official Templates */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-lg font-bold text-[#0f172a]">
          Official UIUC Word templates &amp; formatting resources
        </h2>
        <p className="mt-2 text-sm text-[#334155]">
          Official templates help you start a new document with the Spring 2026 styles already configured, while ThesisAlign checks and formats an existing Word draft.
        </p>
        <div className="mt-4 grid gap-2.5 text-xs font-semibold sm:grid-cols-2">
          <a href="https://grad.illinois.edu/academics/thesis-dissertation/format-requirements" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            UIUC Format Requirements &amp; Official DOCX Templates <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="https://grad.illinois.edu/academics/thesis-dissertation/thesis-updates-digital-accessibility" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            Spring 2026 &amp; Digital Accessibility Updates <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="https://grad.illinois.edu/academics/thesis-dissertation/depositing-your-thesis" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            Depositing Your Thesis in IDEALS <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="https://grad.illinois.edu/academics/thesis-dissertation/deposit-checklist" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            Graduate College Deposit Checklist <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* I: Checklist */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a] mb-4">
          UIUC formatting checklist
        </h2>
        <UiucChecklist />
      </section>

      {/* L: FAQs */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Frequently asked questions
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {UIUC_FAQS.map((item, idx) => (
            <div key={idx} className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
              <h3 className="text-sm font-semibold text-[#0f172a]">{item.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal Links */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-base font-bold text-[#0f172a]">
          Related Word formatting guides
        </h2>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-[#4338ca]">
          <Link href="/resources/thesis-formatting-guide/" className="hover:underline">Thesis formatting guide →</Link>
          <Link href="/resources/thesis-page-numbering/" className="hover:underline">Thesis page numbering →</Link>
          <Link href="/resources/dissertation-page-numbering/" className="hover:underline">Dissertation page numbering →</Link>
          <Link href="/resources/thesis-margins/" className="hover:underline">Thesis margins →</Link>
          <Link href="/resources/thesis-title-page/" className="hover:underline">Title page format →</Link>
          <Link href="/resources/thesis-heading-format/" className="hover:underline">Heading format →</Link>
          <Link href="/resources/thesis-table-of-contents/" className="hover:underline">Table of contents →</Link>
          <Link href="/resources/thesis-formatting-checklist/" className="hover:underline">Master&apos;s checklist →</Link>
          <Link href="/resources/dissertation-formatting-checklist/" className="hover:underline">Dissertation checklist →</Link>
        </div>
      </section>

      {/* N: Final CTA */}
      <section className="mt-10 flex flex-col justify-between gap-6 rounded-xl bg-[#172554] p-7 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-xl font-bold text-white">
            Ready to format your UIUC thesis or dissertation?
          </h2>
          <p className="mt-1 text-xs text-[#cbd5e1]">
            Sources reviewed Dec 29, 2026: Illinois Graduate College Format Requirements
            &amp; Spring 2026/Jan 2027 Updates. Independent tool, not affiliated with UIUC.
          </p>
        </div>
        <Link
          href="/thesis-formatter/?preset=uiuc"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
        >
          Format my UIUC thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
