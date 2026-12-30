import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "Online Dissertation Formatter for Word Documents | ThesisAlign",
  },
  description:
    "Format multi-chapter PhD and Master's dissertations in Microsoft Word (.docx) with ThesisAlign while preserving equations, tables, footnotes, and citations.",
  alternates: { canonical: "/dissertation-formatter/" },
};

export default function DissertationFormatterPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
          Online dissertation formatter for multi-chapter manuscripts
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#334155]">
          Doctoral and master&apos;s dissertations often span hundreds of pages,
          multiple section breaks, mathematical equations, footnotes, and extensive
          reference lists. ThesisAlign standardizes your layout in your browser while
          keeping your original file and research content untouched.
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-[#e2e8f0] bg-white p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Built for multi-section doctoral &amp; master&apos;s manuscripts
        </h2>
        <ul className="mt-5 space-y-3.5 text-sm text-[#334155]">
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
            <span>
              <strong className="text-[#0f172a]">
                Section-aware margins &amp; pagination:
              </strong>{" "}
              Applies lowercase Roman numerals (i, ii, iii) to preliminary pages and
              restarts Arabic numbering (1, 2, 3) at Chapter 1 across Word section
              breaks, including title-page top margins where required.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
            <span>
              <strong className="text-[#0f172a]">
                Consistent chapter &amp; subheading hierarchy:
              </strong>{" "}
              Unifies Heading 1, Heading 2, and Heading 3 fonts, sizes, and spacing
              without altering tables, equations, footnotes, or figure captions.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
            <span>
              <strong className="text-[#0f172a]">
                University-specific presets:
              </strong>{" "}
              Includes verified graduate school presets for UT Austin, Texas A&amp;M,
              University of Florida, University of Michigan (Rackham), Ohio State, UCLA,
              Purdue, USC, Penn State, UW–Madison, UIUC, and University of Minnesota.
            </span>
          </li>
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/thesis-formatter/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
          >
            Format my dissertation
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/university-thesis-formatting/"
            className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
          >
            Browse university guidelines
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Preserves complex academic elements
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#334155]">
            Because ThesisAlign modifies your Word document&apos;s underlying styles and
            section properties directly, embedded OMML equations, Zotero/EndNote/Word
            citations, hyperlinks, footnotes, and multi-column tables remain intact.
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Final step before graduate school upload
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#334155]">
            After downloading your formatted <code>.docx</code>, open it in Microsoft
            Word and press <code>Ctrl+A</code> then <code>F9</code> to refresh your
            Table of Contents, List of Figures, and List of Tables. See our{" "}
            <Link
              href="/resources/dissertation-formatting-checklist/"
              className="font-semibold text-[#4338ca] hover:underline"
            >
              dissertation formatting checklist
            </Link>{" "}
            for full pre-submission checks.
          </p>
        </div>
      </div>
    </div>
  );
}
