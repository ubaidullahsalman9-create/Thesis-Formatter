import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { UmnChecklist } from "@/components/UmnChecklist";

export const metadata: Metadata = {
  title: {
    absolute: "University of Minnesota Thesis Formatter | ThesisAlign",
  },
  description:
    "Check and format your University of Minnesota thesis or dissertation in Word. Fix margins, spacing, headings, and page numbering using UMN formatting guidelines.",
  alternates: { canonical: "/thesis-formatting/university-of-minnesota/" },
  openGraph: {
    title: "University of Minnesota Thesis Formatter | ThesisAlign",
    description:
      "Check and format your University of Minnesota Twin Cities thesis or dissertation in Microsoft Word (.docx) using GSSP guidelines.",
    url: `${SITE_CONFIG.baseUrl}/thesis-formatting/university-of-minnesota/`,
    siteName: SITE_CONFIG.brandName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "University of Minnesota Thesis Formatter | ThesisAlign",
    description:
      "Check and format your University of Minnesota Twin Cities thesis or dissertation in Microsoft Word (.docx) using GSSP guidelines.",
  },
};

const UMN_FAQS = [
  {
    q: "What are University of Minnesota thesis formatting requirements?",
    a: "UMN Twin Cities Graduate Student Services and Progress (GSSP) requires at least 1-inch margins on all sides, standard legible fonts of 10 pt or larger, 1.5x or double spacing for main body text, unnumbered and uncounted title and copyright pages, lowercase Roman numerals starting at i for remaining front matter, and Arabic numerals starting at 1 for the main body through appendices.",
  },
  {
    q: "What margins does UMN require?",
    a: "At least 1 inch (2.6 cm) on top, bottom, left, and right throughout the entire manuscript, including notes, bibliography, and appendices.",
  },
  {
    q: "Can I use a wider margin for printing?",
    a: "Yes. GSSP notes that a 1.5-inch (3.9 cm) left margin is recommended if you intend to print personal bound copies. ThesisAlign preserves a compliant 1.5-inch left margin.",
  },
  {
    q: "What fonts and font sizes are recommended?",
    a: "GSSP recommends standard fonts such as Times New Roman, Helvetica, Arial, or Courier at 10 pt or larger for body text (at least 9 pt for footnotes and headings). Department-approved fonts are preserved.",
  },
  {
    q: "Does UMN require double spacing?",
    a: "Main body text must be either double-spaced (2.0x) or 1.5-spaced. Long quotations, footnotes, endnotes, bibliography entries, captions, and appendices may be single-spaced.",
  },
  {
    q: "How should introductory pages be numbered?",
    a: "After the unnumbered Title Page and optional Copyright Page, remaining introductory pages (Acknowledgments, Dedication, Abstract, Table of Contents, List of Tables, List of Figures) use lowercase Roman numerals beginning with i.",
  },
  {
    q: "Does the copyright page count toward page numbering?",
    a: "No. Both the Title Page and optional Copyright Page must neither be numbered nor counted. The first numbered introductory page begins with lowercase Roman numeral i.",
  },
  {
    q: "Where should landscape page numbers appear?",
    a: "On landscape-oriented pages, page numbers must NOT appear in the top margin. Place landscape page numbers in the footer and verify placement in Microsoft Word.",
  },
  {
    q: "What belongs on the UMN title page?",
    a: "One title, your official/preferred/degree name on record, degree designation, advisor (and co-advisor if applicable), and the year the degree is awarded (not necessarily the defense year). No page number appears on the title page.",
  },
  {
    q: "Is an abstract mandatory?",
    a: "An in-document abstract is optional/recommended (and may appear at the start or per chapter depending on your field), though an abstract is required during online submission through ProQuest.",
  },
  {
    q: "Are Lists of Figures and Tables required?",
    a: "They are recommended when figures or tables are included in your manuscript, numbered in lowercase Roman numerals, and listed in the Table of Contents.",
  },
  {
    q: "Can I include references after each chapter?",
    a: "Yes. UMN permits either references at the end of individual chapters or a cumulative bibliography before appendices.",
  },
  {
    q: "Where can I find an official UMN thesis template or sample page?",
    a: "UMN GSSP publishes official formatting guidelines and a sample title page via One Stop and Google Drive, and University Libraries provides a Word dissertation formatting guide. There is no single mandatory university-wide Word template.",
  },
  {
    q: "How do I submit my thesis through ProQuest?",
    a: "Export your complete manuscript as a single PDF under 1,000 MB, submit it via ProQuest ETD Administrator (z.umn.edu/umnthesis), and submit the online Thesis/Dissertation Approval and Deposit Agreement (plus UMNSED for doctoral students).",
  },
  {
    q: "Can ThesisAlign format an existing Word dissertation?",
    a: "Yes. Upload your .docx file, select Master's Plan A Thesis or Doctoral Dissertation, review issues, and download a separate formatted Word document.",
  },
  {
    q: "Does ThesisAlign change academic writing or citations?",
    a: "No. Your text, tables, equations, footnotes, citations, and department reference style remain untouched.",
  },
  {
    q: "Does ThesisAlign guarantee university approval?",
    a: "No. ThesisAlign is independent software not affiliated with the University of Minnesota. Final approval is granted by GSSP.",
  },
];

export default function UniversityOfMinnesotaPage() {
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
        name: "University of Minnesota",
        item: `${SITE_CONFIG.baseUrl}/thesis-formatting/university-of-minnesota/`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: UMN_FAQS.map((item) => ({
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
        <span className="font-semibold text-[#0f172a]">University of Minnesota</span>
      </nav>

      {/* A. Hero */}
      <section className="mt-5 border-b border-[#e2e8f0] pb-10">
        <div className="max-w-3xl">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            University of Minnesota Thesis &amp; Dissertation Formatter
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#334155]">
            Check and format your existing Microsoft Word (<code>.docx</code>)
            Master&apos;s Plan A thesis or doctoral dissertation against University of
            Minnesota Twin Cities (GSSP) formatting guidelines—privately on your
            device.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/thesis-formatter/?preset=university-of-minnesota&degree=masters"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
            >
              Format my Minnesota thesis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/thesis-formatter/?preset=university-of-minnesota&degree=doctoral"
              className="inline-flex items-center gap-2 rounded-lg border border-[#4338ca] bg-[#eef2ff] px-4 py-2.5 text-sm font-semibold text-[#4338ca] transition-colors hover:bg-[#e0e7ff]"
            >
              Format my Minnesota dissertation
            </Link>
            <Link
              href="/thesis-formatting-checker/?preset=university-of-minnesota"
              className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
            >
              Check UMN formatting
            </Link>
          </div>
          <p className="mt-3 text-xs text-[#64748b]">
            Covers Master&apos;s Plan A theses and doctoral dissertations (does not
            replace department-specific rules or Plan B/C capstones).
          </p>
        </div>
      </section>

      {/* B. Requirements Table */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a]">
          Formatting requirements at a glance
        </h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold uppercase text-[#64748b]">
                <tr>
                  <th className="px-5 py-3">Element</th>
                  <th className="px-5 py-3">Official UMN Rule / Recommendation</th>
                  <th className="px-5 py-3">Formatter Default</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] text-[#334155]">
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Margins</th><td className="px-5 py-3">Minimum 1.0&quot; on all sides (notes, references, appendices included)</td><td className="px-5 py-3 text-xs">1.0&quot; (preserves 1.5&quot; left)</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Binding margin</th><td className="px-5 py-3">1.5&quot; left margin recommended if printing physical copies</td><td className="px-5 py-3 text-xs">Accepted without error</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Fonts</th><td className="px-5 py-3">Standard legible font (TNR, Helvetica, Arial, Courier recommended)</td><td className="px-5 py-3 text-xs">Preserves department fonts</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Font sizes</th><td className="px-5 py-3">&gt;=10 pt recommended for body (&gt;=9 pt for footnotes/headings)</td><td className="px-5 py-3 text-xs">12 pt TNR only if &lt;10 pt</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Line spacing</th><td className="px-5 py-3">1.5x or 2.0x body; single allowed for quotes, notes, bib, captions, appendices</td><td className="px-5 py-3 text-xs">2.0x if outside 1.5x/2.0x</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Title &amp; Copyright</th><td className="px-5 py-3">Both unnumbered and uncounted; Copyright page optional</td><td className="px-5 py-3 text-xs">Suppressed &amp; uncounted</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Preliminary numbering</th><td className="px-5 py-3">Lowercase Roman numerals starting at i; upper/lower center or right</td><td className="px-5 py-3 text-xs">Starts at i</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Main-body numbering</th><td className="px-5 py-3">Arabic 1+ through bibliography and appendices</td><td className="px-5 py-3 text-xs">Restarts at 1 on Chapter 1</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Landscape numbering</th><td className="px-5 py-3">No top-margin page numbers on landscape pages</td><td className="px-5 py-3 text-xs">Footer placement + Word check</td></tr>
                <tr><th className="px-5 py-3 font-semibold text-[#0f172a]">Lists &amp; Abstract</th><td className="px-5 py-3">LOF/LOT recommended if figures/tables present; abstract optional/recommended</td><td className="px-5 py-3 text-xs">Advisory check only</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* C & D: Master's Plan A vs Doctoral + Page Numbering */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Master&apos;s Plan A Thesis vs. Doctoral Dissertation
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span><strong>Shared rules:</strong> Margins, fonts, spacing, uncounted title/copyright pages, Roman-to-Arabic transitions, and landscape rules are shared.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span><strong>Degree differences:</strong> Title page uses &ldquo;Thesis&rdquo; vs. &ldquo;Dissertation&rdquo; and the specific degree; doctoral candidates also complete UMNSED.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            UMN page numbering progression
          </h2>
          <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5 font-sans text-xs text-[#334155]">
            Without Copyright: Title Page (unnumbered/uncounted) → TOC / Abstract (i, ii, iii) → Chapter 1 (1, 2, 3...) → Bibliography &amp; Appendices{"\n"}
            With Copyright: Title Page (unnumbered) → Copyright Page (unnumbered) → TOC / Abstract (i, ii, iii) → Chapter 1 (1, 2, 3...)
          </pre>
        </div>
      </section>

      {/* G: Official Resources */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-lg font-bold text-[#0f172a]">
          Official University of Minnesota resources
        </h2>
        <p className="mt-2 text-sm text-[#334155]">
          UMN does not enforce a single mandatory Word template; use the official One Stop submission guidance and GSSP formatting PDF alongside ThesisAlign&apos;s existing-document checker.
        </p>
        <div className="mt-4 grid gap-2.5 text-xs font-semibold sm:grid-cols-2">
          <a href="https://onestop.umn.edu/academics/grad-and-professional/thesis-or-dissertation-submission" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            One Stop: Thesis or Dissertation Submission <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="https://drive.google.com/file/d/1-EFscAFvtZbJXyPkCs4OgPQ6IHrAJjEj/view?usp=sharing" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            GSSP Thesis Formatting &amp; Submission Guidelines (PDF) <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="https://libguides.umn.edu/c.php?g=902394&p=6494613" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            UMN Libraries: Word Dissertation Formatting Guide <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="https://grad.umn.edu/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline">
            University of Minnesota Graduate School <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* H: Checklist */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a] mb-4">
          UMN formatting checklist
        </h2>
        <UmnChecklist />
      </section>

      {/* K: FAQs */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Frequently asked questions
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {UMN_FAQS.map((item, idx) => (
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
          Related formatting guides
        </h2>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-[#4338ca]">
          <Link href="/resources/thesis-formatting-guide/" className="hover:underline">Thesis formatting guide →</Link>
          <Link href="/resources/thesis-margins/" className="hover:underline">Thesis margins →</Link>
          <Link href="/resources/thesis-page-numbering/" className="hover:underline">Thesis page numbering →</Link>
          <Link href="/resources/dissertation-page-numbering/" className="hover:underline">Dissertation page numbering →</Link>
          <Link href="/resources/thesis-title-page/" className="hover:underline">Title page format →</Link>
          <Link href="/resources/thesis-heading-format/" className="hover:underline">Heading format →</Link>
          <Link href="/resources/thesis-table-of-contents/" className="hover:underline">Table of contents →</Link>
          <Link href="/resources/thesis-formatting-checklist/" className="hover:underline">Master&apos;s checklist →</Link>
          <Link href="/resources/dissertation-formatting-checklist/" className="hover:underline">Dissertation checklist →</Link>
        </div>
      </section>

      {/* L & M: Final CTA */}
      <section className="mt-10 flex flex-col justify-between gap-6 rounded-xl bg-[#172554] p-7 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-xl font-bold text-white">
            Ready to format your University of Minnesota manuscript?
          </h2>
          <p className="mt-1 text-xs text-[#cbd5e1]">
            Sources reviewed Dec 30, 2026: UMN One Stop &amp; GSSP Guidelines (Jan 2023).
            Independent tool, not affiliated with the University of Minnesota.
          </p>
        </div>
        <Link
          href="/thesis-formatter/?preset=university-of-minnesota"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
        >
          Format my Minnesota thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
