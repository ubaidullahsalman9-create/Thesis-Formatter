import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { PennStateChecklist } from "@/components/PennStateChecklist";

export const metadata: Metadata = {
  title: {
    absolute: "Penn State Thesis & Dissertation Formatting Tool | ThesisAlign",
  },
  description:
    "Check and format your Penn State thesis or dissertation. Fix margins, fonts, headings, page numbers, and references with ThesisAlign's Word formatting tool.",
  alternates: { canonical: "/thesis-formatting/penn-state/" },
  openGraph: {
    title: "Penn State Thesis & Dissertation Formatting Tool | ThesisAlign",
    description:
      "Check and format your Penn State thesis or dissertation in Microsoft Word (.docx) using Fox Graduate School guidelines.",
    url: `${SITE_CONFIG.baseUrl}/thesis-formatting/penn-state/`,
    siteName: SITE_CONFIG.brandName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Penn State Thesis & Dissertation Formatting Tool | ThesisAlign",
    description:
      "Check and format your Penn State thesis or dissertation in Microsoft Word (.docx) using Fox Graduate School guidelines.",
  },
};

const PENN_STATE_FAQS = [
  {
    q: "What are Penn State's thesis formatting requirements?",
    a: "According to the Fox Graduate School Thesis and Dissertation Handbook (August 2026 edition), manuscripts must use US Letter paper, 0.75\" or 1.0\" margins (wider left margin optional for binding), a standard 10–12 pt font for body text, single/1.5/double spacing, lowercase Roman numerals for front matter, and Arabic numerals starting at 1 on Chapter 1.",
  },
  {
    q: "What margins does Penn State require for dissertations?",
    a: "Penn State accepts 0.75-inch or 1-inch margins on all four sides (top, bottom, left, and right). The official Word templates default to 1.0 inch on all sides, and a wider left margin (such as 1.5 inches) is permitted if you plan to bind a personal copy.",
  },
  {
    q: "Which fonts and font sizes are accepted?",
    a: "Use a standard typeface in 10-, 11-, or 12-point size for body text (the official Penn State Word templates default to Times New Roman 11 pt). Titles and chapter headings may be larger up to 18 pt, and reduced type down to 9 pt is allowed in tables, figures, and appendices.",
  },
  {
    q: "How should Penn State thesis pages be numbered?",
    a: "Front matter uses lowercase Roman numerals: the Title Page counts as page i with the number hidden, the Committee Page is page ii, and the Abstract begins on page iii. Main text starts at Arabic numeral 1 on Chapter 1 and continues through References and Appendices. Numbers may be upper-right, lower-right, or centered—never on the left.",
  },
  {
    q: "Where can I download the official Penn State thesis template?",
    a: "Official Master's thesis and doctoral dissertation Word templates are available on the Fox Graduate School's Thesis and Dissertation Templates page at gradschool.psu.edu.",
  },
  {
    q: "Does Penn State require a committee page?",
    a: "Yes. Both Master's theses and doctoral dissertations require a Committee Page on page ii immediately before the Abstract. Do not include inked or electronic signatures, \"Dr.\", \"Ph.D.\", or duplicate member names.",
  },
  {
    q: "Is a Vita required for a Penn State dissertation?",
    a: "Yes. A one-page, unnumbered Vita placed as the very last page of the document is mandatory for doctoral dissertations and optional for Master's theses. The Vita must not be listed in the Table of Contents.",
  },
  {
    q: "Can ThesisAlign format my existing Word thesis?",
    a: "Yes. Upload your existing .docx manuscript, select Master's Thesis or Doctoral Dissertation under the Penn State preset, review detected layout issues, and download a separate formatted Word file.",
  },
  {
    q: "Does ThesisAlign change my research or citations?",
    a: "No. ThesisAlign only updates layout and style properties such as margins, fonts, spacing, headings, and page-number fields. Your writing, equations, tables, figures, footnotes, and citations remain intact.",
  },
  {
    q: "Do I still need to review the document in Microsoft Word?",
    a: "Yes. After downloading, open the file in Microsoft Word to refresh dynamic Table of Contents, List of Figures, and List of Tables fields (Ctrl+A then F9), verify the Committee Page and 1-page unnumbered Vita, and inspect final PDF pagination.",
  },
  {
    q: "Does ThesisAlign replace Penn State's official format review?",
    a: "No. ThesisAlign is independent software not affiliated with Penn State. All students must still submit their PDF through Penn State's eTD system for official Office of Theses and Dissertations format review.",
  },
];

export default function PennStateFormattingPage() {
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
        name: "Penn State University",
        item: `${SITE_CONFIG.baseUrl}/thesis-formatting/penn-state/`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PENN_STATE_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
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

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#64748b]">
        <Link href="/" className="hover:text-[#0f172a]">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/university-thesis-formatting/" className="hover:text-[#0f172a]">
          Universities
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-[#0f172a]">Penn State University</span>
      </nav>

      {/* A. Hero Section */}
      <section className="mt-5 border-b border-[#e2e8f0] pb-10">
        <div className="max-w-3xl">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            Penn State Thesis &amp; Dissertation Formatter
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#334155]">
            Check and format your existing Microsoft Word (<code>.docx</code>) Master&apos;s
            thesis or doctoral dissertation against The Pennsylvania State University
            Fox Graduate School formatting guidelines—privately inside your browser.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/thesis-formatter/?preset=penn-state&degree=masters"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
            >
              Format my Penn State thesis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/thesis-formatter/?preset=penn-state&degree=doctoral"
              className="inline-flex items-center gap-2 rounded-lg border border-[#4338ca] bg-[#eef2ff] px-4 py-2.5 text-sm font-semibold text-[#4338ca] transition-colors hover:bg-[#e0e7ff]"
            >
              Format a Penn State dissertation
            </Link>
            <Link
              href="/thesis-formatting-checker/?preset=penn-state"
              className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
            >
              Check formatting
            </Link>
          </div>
          <p className="mt-3 text-xs text-[#64748b]">
            Supports Master&apos;s theses and doctoral dissertations. Final eTD PDF
            pagination, TOC updates, and committee sign-offs require Microsoft Word and
            Graduate School review.
          </p>
        </div>
      </section>

      {/* B. Penn State Formatting Requirements */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a]">
          Penn State formatting requirements
        </h2>
        <p className="mt-2 text-sm text-[#334155]">
          Verified against the J. Jeffrey and Ann Marie Fox Graduate School{" "}
          <em>Thesis and Dissertation Handbook</em> (August 2026 edition) and official
          Word templates. Permitted alternatives are preserved rather than overwritten.
        </p>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold uppercase text-[#64748b]">
                <tr>
                  <th className="px-5 py-3">Element</th>
                  <th className="px-5 py-3">Verified Requirement</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] text-[#334155]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Paper size</th>
                  <td className="px-5 py-3.5">US Letter (8.5&quot; × 11&quot;)</td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">Required</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Margins</th>
                  <td className="px-5 py-3.5">
                    0.75&quot; or 1.0&quot; on all sides (official templates default to
                    1.0&quot;; wider left margin such as 1.5&quot; permitted for binding)
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">
                    Required range
                  </td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">
                    Fonts &amp; sizes
                  </th>
                  <td className="px-5 py-3.5">
                    Standard 10, 11, or 12 pt typeface for body text (official templates
                    default to Times New Roman 11 pt); headings up to 18 pt; tables,
                    figures, and appendices at least 9 pt
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">
                    Required range
                  </td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Line spacing</th>
                  <td className="px-5 py-3.5">
                    Single (1.0x), 1.5x, or double (2.0x) spacing for main text
                    (official templates default to 2.0x)
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">
                    Permitted options
                  </td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">
                    Chapter headings
                  </th>
                  <td className="px-5 py-3.5">
                    Each chapter, front matter item, reference section, and appendix
                    starts on a new page; avoid orphaned headings at page bottom
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">Required</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">
                    Preliminary pages
                  </th>
                  <td className="px-5 py-3.5">
                    Title Page (i, hidden) → Committee Page (ii) → Abstract (iii+) →
                    Table of Contents → Lists of Figures/Tables → Optional
                    Acknowledgments/Preface
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">Required</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">
                    Page numbering
                  </th>
                  <td className="px-5 py-3.5">
                    Lowercase Roman front matter; Arabic 1+ starting Chapter 1 through
                    appendices. Upper-right, lower-right, or centered only (never left;
                    no running headers)
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">Required</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">References</th>
                  <td className="px-5 py-3.5">
                    Consistent scholarly citation manual chosen by your academic
                    discipline
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#64748b]">
                    Discipline-dependent
                  </td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#0f172a]">Vita</th>
                  <td className="px-5 py-3.5">
                    Final page, unnumbered, maximum 1 page, excluded from Table of
                    Contents
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#0f172a]">
                    Mandatory (PhD) / Optional (Master&apos;s)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* C. Master's Thesis vs Doctoral Dissertation */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Master&apos;s Thesis rules
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span>
                <strong>Title Page:</strong> Identifies the document as a{" "}
                <em>Thesis</em>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span>
                <strong>Committee Page (page ii):</strong> Designates{" "}
                <em>Thesis Advisor</em> (or <em>Thesis Co-Advisor</em>) and does not
                include a Committee Chair. Non-graduate faculty use{" "}
                <em>Special Signatory</em>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span>
                <strong>Vita:</strong> Optional for Master&apos;s theses.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Doctoral Dissertation rules
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span>
                <strong>Title Page:</strong> Identifies the document as a{" "}
                <em>Dissertation</em>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span>
                <strong>Committee Page (page ii):</strong> Designates{" "}
                <em>Dissertation Advisor</em> (or <em>Co-Advisor</em>) and{" "}
                <em>Chair of Committee</em> (or <em>Co-Chair</em>). Non-graduate faculty
                attending defense use <em>Special Member</em>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
              <span>
                <strong>Vita:</strong> Mandatory 1-page unnumbered Vita placed as the
                last page of the dissertation.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* D. How to format a Penn State thesis in Word */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          How to format a Penn State thesis in Word with ThesisAlign
        </h2>
        <ol className="mt-4 grid gap-4 text-sm text-[#334155] sm:grid-cols-2 lg:grid-cols-3">
          <li>
            <strong className="text-[#0f172a]">1. Add your Word manuscript:</strong>{" "}
            Open the{" "}
            <Link href="/thesis-formatter/?preset=penn-state" className="font-semibold text-[#4338ca] hover:underline">
              Thesis Formatter
            </Link>{" "}
            and select your <code>.docx</code> file.
          </li>
          <li>
            <strong className="text-[#0f172a]">2. Choose document type:</strong> Select{" "}
            <em>Master&apos;s Thesis</em> or <em>Doctoral Dissertation</em> under Penn
            State settings.
          </li>
          <li>
            <strong className="text-[#0f172a]">3. Review formatting issues:</strong>{" "}
            Inspect detected margin, font, spacing, heading, and front-matter checks.
          </li>
          <li>
            <strong className="text-[#0f172a]">4. Apply selected corrections:</strong>{" "}
            Update layout rules while keeping your tables, equations, and citations
            untouched.
          </li>
          <li>
            <strong className="text-[#0f172a]">5. Download formatted Word file:</strong>{" "}
            Save the new <code>.docx</code> output without modifying your original
            draft.
          </li>
          <li>
            <strong className="text-[#0f172a]">6. Complete final Word checks:</strong>{" "}
            Press <code>Ctrl+A</code> then <code>F9</code> to update TOC/lists and
            confirm PDF accessibility before eTD upload.
          </li>
        </ol>
      </section>

      {/* E. Interactive Checklist */}
      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-[#0f172a] mb-4">
          Penn State formatting checklist
        </h2>
        <PennStateChecklist />
      </section>

      {/* F. Common Mistakes & G. Official Templates */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Common Penn State formatting mistakes
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li>• Placing page numbers on the left side or adding running headers</li>
            <li>• Listing Title Page, Committee Page, Abstract, or Vita in the Table of Contents</li>
            <li>• Including signatures, &ldquo;Dr.&rdquo;, or &ldquo;Ph.D.&rdquo; on the Committee Page</li>
            <li>• Numbering the doctoral Vita page or exceeding the 1-page limit</li>
            <li>• Numbering appendices as &ldquo;A-1&rdquo; instead of continuing main Arabic numbering</li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Official Penn State templates &amp; handbook
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            <strong>Official templates</strong> help you start a new manuscript from
            scratch, while <strong>ThesisAlign</strong> helps you inspect and format an
            existing Word draft.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 text-xs font-semibold">
            <a
              href="https://gradschool.psu.edu/academics/theses-and-dissertations/thesis-and-dissertation-templates"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              Download official Penn State Word templates <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://gradschool.psu.edu/assets/uploads/documents/Thesis-and-Dissertation-Handbook08272026.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              Read Thesis &amp; Dissertation Handbook (Aug 2026 PDF) <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://gradschool.psu.edu/academics/theses-and-dissertations/tips-support"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              Penn State formatting tips &amp; support <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://gradschool.psu.edu/academics/theses-and-dissertations/submission-procedure"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
            >
              eTD submission procedure <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* H. What ThesisAlign can and cannot check */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-lg font-bold text-[#0f172a]">
          What ThesisAlign can and cannot check
        </h2>
        <div className="mt-4 grid gap-6 text-sm text-[#334155] sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-[#0f172a]">Automated checks &amp; fixes</h3>
            <p className="mt-1.5 leading-relaxed">
              US Letter page size, 0.75&quot;–1.0&quot; margin ranges, 10–12 pt body
              font sizes, 1.0x/1.5x/2.0x line spacing, Heading 1–3 hierarchy, reference
              hanging indents, and Roman-to-Arabic <code>PAGE</code> field numbering.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0f172a]">Manual Word &amp; eTD checks</h3>
            <p className="mt-1.5 leading-relaxed">
              Committee name matching against LionPATH, TOC exclusions and field
              refreshes, ensuring the doctoral Vita fits on one unnumbered page, PDF/A
              accessibility tagging, and department-specific exceptions.
            </p>
          </div>
        </div>
      </section>

      {/* I. FAQs */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Frequently asked questions
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {PENN_STATE_FAQS.map((item, idx) => (
            <div key={idx} className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
              <h3 className="text-sm font-semibold text-[#0f172a]">{item.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Guides */}
      <section className="mt-10 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-base font-bold text-[#0f172a]">
          Related Word formatting guides
        </h2>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-[#4338ca]">
          <Link href="/resources/thesis-page-numbering/" className="hover:underline">
            Roman &amp; Arabic page numbering →
          </Link>
          <Link href="/resources/dissertation-page-numbering/" className="hover:underline">
            Dissertation page numbering →
          </Link>
          <Link href="/resources/thesis-margins/" className="hover:underline">
            Thesis margin setup →
          </Link>
          <Link href="/resources/thesis-title-page/" className="hover:underline">
            Title page format →
          </Link>
          <Link href="/resources/thesis-table-of-contents/" className="hover:underline">
            Table of contents updates →
          </Link>
          <Link href="/resources/dissertation-formatting-checklist/" className="hover:underline">
            Dissertation checklist →
          </Link>
        </div>
      </section>

      {/* J. Sources & Disclaimer + K. Final CTA */}
      <section className="mt-10 flex flex-col justify-between gap-6 rounded-xl bg-[#172554] p-7 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-xl font-bold text-white">
            Ready to check or format your Penn State manuscript?
          </h2>
          <p className="mt-1 text-xs text-[#cbd5e1]">
            Sources reviewed Dec 29, 2026: Fox Graduate School Handbook (Aug 2026) &amp;
            official Word templates. Independent tool, not affiliated with Penn State.
          </p>
        </div>
        <Link
          href="/thesis-formatter/?preset=penn-state"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
        >
          Format my Penn State thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
