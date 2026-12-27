import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about ThesisAlign, an independent browser-based thesis and dissertation formatting application for Microsoft Word (.docx) manuscripts.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
        About {SITE_CONFIG.brandName}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#334155]">
        {SITE_CONFIG.brandName} is an independent academic formatting application built
        for graduate students, doctoral candidates, and researchers preparing theses,
        dissertations, and research papers in Microsoft Word (<code>.docx</code>).
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Why thesis formatting is difficult—and why {SITE_CONFIG.brandName} exists
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            Graduate schools enforce strict layout manuals covering page dimensions,
            margins, fonts, line spacing, heading hierarchy, preliminary page order,
            and Roman-to-Arabic page numbering. In long Word manuscripts, pasted text,
            inherited style overrides, and multiple section breaks routinely cause
            formatting inconsistencies that delay graduation approval.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            {SITE_CONFIG.brandName} was developed to check those rules systematically
            and apply safe layout corrections directly in your browser—without
            requiring you to upload unpublished research to an external server or
            rebuild your document from scratch.
          </p>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Who it is for &amp; supported document types
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            {SITE_CONFIG.brandName} is designed for master&apos;s students, PhD
            candidates, and academic authors working with Microsoft Word (
            <code>.docx</code>) manuscripts, including:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-[#334155]">
            <li>• Master&apos;s theses and capstone reports</li>
            <li>• Multi-chapter doctoral dissertations</li>
            <li>• Research papers and journal manuscripts</li>
          </ul>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            University guidelines &amp; how the formatting process works
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            You can select one of our verified US university presets (including UT
            Austin, Texas A&amp;M, University of Florida, University of Michigan, Ohio
            State, UCLA, Purdue, and USC), upload your department&apos;s guideline PDF
            or official Word template, or configure formatting rules manually.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            After analyzing your document, {SITE_CONFIG.brandName} separates automated
            fixes from items that require manual verification in Microsoft Word. When
            you apply formatting, it creates a new <code>.docx</code> download so your
            original file remains untouched.
          </p>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Document ownership, privacy &amp; what cannot be automated
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            You retain full ownership of your work. All document parsing and formatting
            take place locally inside your browser&apos;s temporary memory, and
            {SITE_CONFIG.brandName} never rewrites, paraphrases, or alters your written
            research, equations, tables, figures, footnotes, or citations.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            Some institutional requirements cannot be completed automatically in a
            browser—for example, refreshing dynamic Table of Contents, List of
            Figures, and List of Tables fields (<code>Ctrl+A</code> then{" "}
            <code>F9</code> in Word), verifying visual page breaks, checking printed
            binding tolerances, or confirming PDF accessibility tags.
          </p>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Independent status &amp; feedback
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            {SITE_CONFIG.brandName} is independent software and is not affiliated with,
            sponsored by, or endorsed by any university. Automated checks do not
            guarantee institutional acceptance; always review your final document in
            Microsoft Word against your graduate school&apos;s latest handbook.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            If you spot a guideline update or want to suggest a university preset,
            visit our{" "}
            <Link
              href="/contact/"
              className="font-semibold text-[#4338ca] hover:underline"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/thesis-formatter/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/university-thesis-formatting/"
          className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors hover:bg-[#f8fafc]"
        >
          View university guidelines
        </Link>
      </div>
    </div>
  );
}
