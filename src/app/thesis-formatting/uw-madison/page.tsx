import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { UwMadisonChecklist } from "@/components/UwMadisonChecklist";

export const metadata: Metadata = {
  title: {
    absolute: "UW–Madison Thesis & Dissertation Formatter | ThesisAlign",
  },
  description:
    "Check and format your UW–Madison thesis or dissertation in Word. Review margins, headings, spacing, page numbers, and Graduate School formatting requirements.",
  alternates: { canonical: "/thesis-formatting/uw-madison/" },
  openGraph: {
    title: "UW–Madison Thesis & Dissertation Formatter | ThesisAlign",
    description:
      "Check and format your UW–Madison thesis or dissertation in Microsoft Word (.docx) using Graduate School guidelines.",
    url: `${SITE_CONFIG.baseUrl}/thesis-formatting/uw-madison/`,
    siteName: SITE_CONFIG.brandName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "UW–Madison Thesis & Dissertation Formatter | ThesisAlign",
    description:
      "Check and format your UW–Madison thesis or dissertation in Microsoft Word (.docx) using Graduate School guidelines.",
  },
};

const UW_FAQS = [
  {
    q: "What are UW–Madison dissertation formatting requirements?",
    a: "UW–Madison Graduate School requires a minimum 1-inch margin on all four sides, at least 12-point legible type, double-spaced main text, upper-right page numbers (unnumbered title and optional copyright pages, lowercase Roman numerals starting at i for preliminary pages, and Arabic 1+ for main text), and no running headers or decorative borders.",
  },
  {
    q: "What margins are required for a UW–Madison thesis?",
    a: "At least 1 inch on top, bottom, left, and right for all pages. Wider compliant margins such as 1.25\" or 1.5\" are accepted and preserved by ThesisAlign.",
  },
  {
    q: "What font size should I use for my dissertation?",
    a: "Main text must be at least 12-point type in a legible typeface. Smaller legible font sizes are permitted for notes, captions, superscripts, and subscripts. ThesisAlign preserves compliant 12 pt, 13 pt, and 14 pt body text.",
  },
  {
    q: "Does UW–Madison require double-spaced dissertations?",
    a: "Yes. Main body text must be double-spaced (2.0x). Lengthy quotations, footnotes, endnotes, and bibliographies may be single-spaced with a double space between entries or paragraphs.",
  },
  {
    q: "Where should UW–Madison dissertation page numbers appear?",
    a: "Page numbers must appear in the upper-right corner—1 inch from the top and side on preliminary pages, and at least 0.5 inch from the top and 1 inch from the side in the main text.",
  },
  {
    q: "How do I start Roman and Arabic page numbering?",
    a: "Leave the title page and optional copyright page unnumbered, start the first numbered preliminary page at lowercase Roman numeral i, and insert a Next Page section break before Chapter 1 to restart Arabic numbering at 1.",
  },
  {
    q: "What information belongs on the doctoral title page?",
    a: "The doctoral title page includes a centered dissertation block (title, author, degree, program, UNIVERSITY OF WISCONSIN–MADISON, conferral year) plus a left-aligned Final Oral Examination date (MM/DD/YYYY) and committee member list with titles and departments on the same page.",
  },
  {
    q: "How is the Master's thesis title page different?",
    a: "The Master's thesis title page is center-aligned, vertically centered, and double-spaced with a camel-case title, degree name, program in parentheses, UNIVERSITY OF WISCONSIN–MADISON, and conferral year—without the doctoral defense and committee block.",
  },
  {
    q: "Is a copyright page mandatory?",
    a: "No. A copyright page is optional. When included after the title page, it must remain unnumbered and display '© Copyright by [Your Name] [Year]' and 'All Rights Reserved' centered in the bottom third of the page.",
  },
  {
    q: "Does UW–Madison require a 350-word abstract?",
    a: "For doctoral deposits through ProQuest/UMI ETD Administrator, you submit a separate English UMI abstract of 350 words or fewer. ThesisAlign does not enforce a 350-word cap on an in-document abstract.",
  },
  {
    q: "Where can I find official dissertation templates and title-page examples?",
    a: "UW–Madison's Graduate School publishes formatting instructions and sample descriptions directly on its Master's Guide and Doctoral Guide pages at grad.wisc.edu rather than a single mandatory full Word template.",
  },
  {
    q: "Can ThesisAlign check an existing Word dissertation?",
    a: "Yes. Upload your .docx manuscript to check margins, minimum font size, double spacing, upper-right page-number fields, and DOCX accessibility indicators privately in your browser.",
  },
  {
    q: "Can ThesisAlign correct landscape page numbering?",
    a: "ThesisAlign preserves landscape sections and wide tables without converting them to portrait, and flags them for manual Microsoft Word verification so you can confirm portrait-style rotated page numbers.",
  },
  {
    q: "Will ThesisAlign alter my research content or citations?",
    a: "No. Your writing, equations, tables, footnotes, endnotes, and department-specific citation style remain untouched.",
  },
  {
    q: "Does ThesisAlign check final PDF accessibility?",
    a: "ThesisAlign performs DOCX-level checks (such as heading structure and missing image alt text). You must still run Microsoft Word's Accessibility Checker and verify the exported PDF against UW–Madison's ADA Title II guidance (effective April 26, 2027).",
  },
  {
    q: "Does ThesisAlign guarantee Graduate School approval?",
    a: "No. ThesisAlign is independent software not affiliated with UW–Madison. Final acceptance is determined by the UW–Madison Graduate School.",
  },
];

export default function UwMadisonFormattingPage() {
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
        name: "UW–Madison",
        item: `${SITE_CONFIG.baseUrl}/thesis-formatting/uw-madison/`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: UW_FAQS.map((item) => ({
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
        <span className="font-semibold text-[#0f172a]">UW–Madison</span>
      </nav>

      {/* Section A: Hero */}
      <section className="mt-5 border-b border-[#e2e8f0] pb-10">
        <div className="max-w-3xl">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            University of Wisconsin–Madison Thesis &amp; Dissertation Formatter
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#334155]">
            Check and format your existing Microsoft Word (<code>.docx</code>)
            Master&apos;s thesis or doctoral dissertation against UW–Madison Graduate
            School formatting guidance—privately inside your browser.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/thesis-formatter/?preset=uw-madison&degree=masters"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
            >
              Format my UW–Madison thesis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/thesis-formatter/?preset=uw-madison&degree=doctoral"
              className="inline-flex items-center gap-2 rounded-lg border border-[#4338ca] bg-[#eef2ff] px-4 py-2.5 text-sm font-semibold text-[#4338ca] transition-colors hover:bg-[#e0e7ff]"
            >
              Format my UW–Madison dissertation
            </Link>
            <Link
              href="/thesis-formatting-checker/?preset=uw-madison"
              className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
            >
              Check my formatting
            </Link>
          </div>
          <p className="mt-3 text-xs text-[#64748b]">
            For Master&apos;s programs requiring a thesis deposit and all doctoral
            dissertations. Landscape page-number rotation and final PDF accessibility
            must be verified in Microsoft Word.
          </p>
        </div>
      </section>

      {/* Section B: Requirements Table */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a]">
          UW–Madison formatting requirements at a glance
        </h2>
        <p className="mt-2 text-sm text-[#334155]">
          Verified against the UW–Madison Graduate School Master&apos;s and Doctoral
          Completion Guides. Compliant wider margins, larger fonts, and landscape
          sections are preserved.
        </p>
        <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold uppercase text-[#64748b]">
                <tr>
                  <th className="px-5 py-3">Element</th>
                  <th className="px-5 py-3">Official UW–Madison Rule</th>
                  <th className="px-5 py-3">Formatter Default</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] text-[#334155]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Margins</th>
                  <td className="px-5 py-3.5">Minimum 1.0&quot; on all four sides</td>
                  <td className="px-5 py-3.5 text-xs">1.0&quot; (preserves wider compliant margins)</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Font size</th>
                  <td className="px-5 py-3.5">At least 12 pt legible type (smaller permitted in notes/captions)</td>
                  <td className="px-5 py-3.5 text-xs">12 pt Times New Roman if below 12 pt</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Line spacing</th>
                  <td className="px-5 py-3.5">Double-spaced (2.0x) main text; single-spaced quotes/notes/bib allowed</td>
                  <td className="px-5 py-3.5 text-xs">2.0x on main body paragraphs</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Title page</th>
                  <td className="px-5 py-3.5">Unnumbered; Master&apos;s centered vs. Doctoral title + defense/committee block</td>
                  <td className="px-5 py-3.5 text-xs">Validated without fabricating details</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Copyright page</th>
                  <td className="px-5 py-3.5">Optional; placed after title page; unnumbered</td>
                  <td className="px-5 py-3.5 text-xs">Preserved unnumbered if present</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Preliminary numbering</th>
                  <td className="px-5 py-3.5">Lowercase Roman numerals starting at i (not shifted by title/copyright)</td>
                  <td className="px-5 py-3.5 text-xs">Starts at i on first numbered prelim page</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Main-body numbering</th>
                  <td className="px-5 py-3.5">Arabic 1+ starting Chapter 1, continuing through appendices</td>
                  <td className="px-5 py-3.5 text-xs">Restarts at 1 on Chapter 1</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Page-number position</th>
                  <td className="px-5 py-3.5">Upper-right corner (1.0&quot; top/side prelim; &gt;=0.5&quot; top main); no running headers</td>
                  <td className="px-5 py-3.5 text-xs">Upper-right PAGE field</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">References</th>
                  <td className="px-5 py-3.5">Major program determines bibliography/citation style</td>
                  <td className="px-5 py-3.5 text-xs">Not forced; preserved untouched</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Accessibility</th>
                  <td className="px-5 py-3.5">ADA Title II digital accessibility effective April 26, 2027</td>
                  <td className="px-5 py-3.5 text-xs">DOCX heading &amp; alt-text check</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section C: Master's vs Doctoral */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">Master&apos;s Thesis</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span><strong>Title page:</strong> Center-aligned, vertically centered, double-spaced, camel-case title, no committee block.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span><strong>Deposit:</strong> Deposited at Memorial Library when required by your Master&apos;s program.</span>
            </li>
          </ul>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">Doctoral Dissertation</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span><strong>Title page:</strong> Centered dissertation block plus left-aligned Final Oral Examination date (MM/DD/YYYY) and committee list.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span><strong>Deposit:</strong> ProQuest/UMI ETD Administrator with separate English UMI abstract (&le; 350 words), warrant, fee receipt, and SED/DES certificates.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Section D & E: How to Format & Page Numbering */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            How to format a UW–Madison dissertation in Word
          </h2>
          <ol className="mt-3 space-y-2 text-sm text-[#334155]">
            <li>1. Add your existing <code>.docx</code> manuscript in the formatter.</li>
            <li>2. Choose <em>Master&apos;s Thesis</em> or <em>Doctoral Dissertation</em>.</li>
            <li>3. Review margins, minimum 12 pt font, spacing, and accessibility flags.</li>
            <li>4. Apply selected fixes without altering research content or citations.</li>
            <li>5. Preview and download your separate formatted Word file.</li>
            <li>6. Refresh TOC fields (<code>Ctrl+A</code> → <code>F9</code>) and run Word&apos;s Accessibility Checker.</li>
          </ol>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            UW–Madison page numbering sequence
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#334155]">
            Unlike schools where the title page counts as <em>i</em>, UW–Madison
            leaves the title page and optional copyright page unnumbered and starts
            the first numbered preliminary page at <strong>i</strong> in the
            upper-right corner:
          </p>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5 font-sans text-xs text-[#334155]">
            Title Page (no number) → Optional Copyright Page (no number) → Table of Contents / Abstract (i, ii, iii in upper-right) → [Next Page Section Break] → Chapter 1 (1, 2, 3... in upper-right) → References &amp; Appendices (continuous Arabic)
          </pre>
        </div>
      </section>

      {/* Section G: Checklist */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a] mb-4">
          UW–Madison formatting checklist
        </h2>
        <UwMadisonChecklist />
      </section>

      {/* Section H & I: Mistakes & Official Resources */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Common UW–Madison formatting mistakes
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li>• Margins smaller than 1.0&quot; or body font smaller than 12 pt</li>
            <li>• Single-spaced main text instead of double spacing</li>
            <li>• Placing page numbers in a bottom footer or adding running headers</li>
            <li>• Starting preliminary numbering at <em>ii</em> instead of <em>i</em></li>
            <li>• Centering the doctoral committee block or omitting MM/DD/YYYY defense date</li>
            <li>• Missing alt text on figures or skipped heading levels before PDF export</li>
          </ul>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Official UW–Madison resources
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#334155]">
            UW–Madison&apos;s Graduate School publishes live formatting rules and
            sample specifications directly on its guide pages (legacy 2022/2023 PDF
            shortlinks now return 404).
          </p>
          <div className="mt-4 flex flex-col gap-2.5 text-xs font-semibold">
            <a
              href="https://grad.wisc.edu/academics/doctoral-guide/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              Doctoral Degree Completion &amp; Formatting Guide <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://grad.wisc.edu/academics/masters-guide/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              Master&apos;s Degree Completion &amp; Thesis Guide <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://grad.wisc.edu/academics/doctoral-guide/dissertation-help/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              UW–Madison Dissertation Help <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Section K: FAQs */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Frequently asked questions
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {UW_FAQS.map((item, idx) => (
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
          <Link href="/resources/thesis-table-of-contents/" className="hover:underline">Table of contents →</Link>
          <Link href="/resources/thesis-heading-format/" className="hover:underline">Heading format →</Link>
          <Link href="/resources/dissertation-formatting-checklist/" className="hover:underline">Dissertation checklist →</Link>
        </div>
      </section>

      {/* Section L & M: Final CTA */}
      <section className="mt-10 flex flex-col justify-between gap-6 rounded-xl bg-[#172554] p-7 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-xl font-bold text-white">
            Ready to format your UW–Madison manuscript?
          </h2>
          <p className="mt-1 text-xs text-[#cbd5e1]">
            Sources reviewed Dec 29, 2026: UW–Madison Graduate School Master&apos;s &amp;
            Doctoral Guides. Independent software, not affiliated with UW–Madison.
          </p>
        </div>
        <Link
          href="/thesis-formatter/?preset=uw-madison"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
