import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Research Paper Formatter for Word (.docx)",
  description:
    "Standardize fonts, line spacing, margins, and reference hanging indentation in Word research papers privately on your device.",
  alternates: { canonical: "/research-paper-formatter/" },
};

export default function ResearchPaperFormatterPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        Research paper formatter for Word manuscripts
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        Prepare seminar papers, journal manuscripts, and capstone reports in Microsoft
        Word without risking broken citations, altered equations, or accidental font
        mismatches from copy-pasting across drafts.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5">
          <h2 className="text-base font-semibold text-[#111827]">
            Typography &amp; reference cleanup
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Switch cleanly between single, 1.5, and double line spacing, unify Times New
            Roman or Arial body text, and apply 0.5&quot; hanging indentation to your
            Works Cited or References section.
          </p>
        </div>
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5">
          <h2 className="text-base font-semibold text-[#111827]">
            Fixes hidden style overrides
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Detects formatting inherited from Word&apos;s Normal style as well as direct
            paragraph overrides, so your manuscript looks consistent from abstract to
            bibliography.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-[#e5e4df] bg-white p-6">
        <h2 className="font-editorial text-lg font-semibold text-[#111827]">
          What stays untouched in your research paper
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[#4b5563]">
          <li className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
            <span>In-text citations, reference manager fields, and hyperlinks</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
            <span>Mathematical equations, data tables, and embedded figures</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
            <span>Footnotes, endnotes, and your original wording</span>
          </li>
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/thesis-formatter/"
          className="inline-flex items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
        >
          Format my paper
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/thesis-formatting-checker/"
          className="inline-flex items-center rounded-md border border-[#d1d5db] bg-white px-5 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#f9fafb]"
        >
          Check formatting first
        </Link>
      </div>
    </div>
  );
}
