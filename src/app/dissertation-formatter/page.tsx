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
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        Online dissertation formatter for multi-chapter manuscripts
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        Doctoral and master&apos;s dissertations often span hundreds of pages, multiple
        section breaks, mathematical equations, footnotes, and extensive reference lists.
        ThesisAlign standardizes your layout in your browser while keeping your original
        file and research content untouched.
      </p>

      <div className="mt-8 rounded-lg border border-[#e5e4df] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[#111827]">
          Built for multi-section doctoral &amp; master&apos;s manuscripts
        </h2>
        <ul className="mt-4 space-y-3 text-sm text-[#4b5563]">
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
            <span>
              <strong className="text-[#111827]">Section-aware margins &amp; pagination:</strong>{" "}
              Applies lowercase Roman numerals (i, ii, iii) to preliminary pages and
              restarts Arabic numbering (1, 2, 3) at Chapter 1 across Word section
              breaks, including title-page top margins where required.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
            <span>
              <strong className="text-[#111827]">Consistent chapter &amp; subheading hierarchy:</strong>{" "}
              Unifies Heading 1, Heading 2, and Heading 3 fonts, sizes, and spacing
              without altering tables, equations, footnotes, or figure captions.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
            <span>
              <strong className="text-[#111827]">University-specific presets:</strong>{" "}
              Includes verified graduate school presets for UT Austin, Texas A&amp;M,
              University of Florida, University of Michigan (Rackham), Ohio State, UCLA,
              Purdue, and USC.
            </span>
          </li>
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/thesis-formatter/"
            className="inline-flex items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
          >
            Format my dissertation
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/university-thesis-formatting/"
            className="inline-flex items-center rounded-md border border-[#d1d5db] bg-white px-5 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#f9fafb]"
          >
            Browse university guidelines
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5">
          <h2 className="text-base font-semibold text-[#111827]">
            Preserves complex academic elements
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Because ThesisAlign modifies your Word document&apos;s underlying styles and
            section properties directly, embedded OMML equations, Zotero/EndNote/Word
            citations, hyperlinks, footnotes, and multi-column tables remain intact.
          </p>
        </div>
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5">
          <h2 className="text-base font-semibold text-[#111827]">
            Final step before graduate school upload
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            After downloading your formatted <code>.docx</code>, open it in Microsoft
            Word and press <code>Ctrl+A</code> then <code>F9</code> to refresh your Table
            of Contents, List of Figures, and List of Tables. See our{" "}
            <Link
              href="/resources/dissertation-formatting-checklist/"
              className="font-medium text-[#1e3a5f] hover:underline"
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
