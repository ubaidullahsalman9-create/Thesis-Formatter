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
    <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
          Research paper formatter for Word manuscripts
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#334155]">
          Prepare seminar papers, journal manuscripts, and capstone reports in
          Microsoft Word without risking broken citations, altered equations, or
          accidental font mismatches from copy-pasting across drafts.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Typography &amp; reference cleanup
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#334155]">
            Switch cleanly between single, 1.5, and double line spacing, unify Times
            New Roman or Arial body text, and apply 0.5&quot; hanging indentation to
            your Works Cited or References section.
          </p>
        </div>
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Fixes hidden style overrides
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#334155]">
            Detects formatting inherited from Word&apos;s Normal style as well as direct
            paragraph overrides, so your manuscript looks consistent from abstract to
            bibliography.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[#e2e8f0] bg-white p-6 sm:p-8">
        <h2 className="font-heading text-lg font-bold text-[#0f172a]">
          What stays untouched in your research paper
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-[#334155]">
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
            <span>In-text citations, reference manager fields, and hyperlinks</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
            <span>Mathematical equations, data tables, and embedded figures</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4338ca]" />
            <span>Footnotes, endnotes, and your original wording</span>
          </li>
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/thesis-formatter/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
          >
            Format my paper
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/thesis-formatting-checker/"
            className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
          >
            Check formatting first
          </Link>
        </div>
      </div>
    </div>
  );
}
