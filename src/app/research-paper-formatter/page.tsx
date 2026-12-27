import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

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
        Research paper formatter
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        Prepare seminar papers, journal manuscripts, and capstone reports in Microsoft
        Word without risking broken citations, altered equations, or accidental font
        mismatches.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5">
          <h2 className="text-base font-semibold text-[#111827]">
            Typography &amp; reference cleanup
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Switch cleanly between single, 1.5, and double line spacing, unify Times New
            Roman or Arial body text, and apply 0.5&quot; hanging indentation to your
            reference list.
          </p>
        </div>
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5">
          <h2 className="text-base font-semibold text-[#111827]">
            Fixes hidden style mismatches
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Detects formatting inherited from Word&apos;s default styles as well as
            pasted text overrides, so your manuscript looks consistent from page one.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/thesis-formatter/"
          className="inline-flex items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
        >
          Format my paper
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
