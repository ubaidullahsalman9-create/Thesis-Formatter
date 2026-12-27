import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `About ${SITE_CONFIG.brandName}`,
  description:
    "Learn about ThesisAlign, an independent browser-based thesis and dissertation formatting tool for Word (.docx) documents.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        About {SITE_CONFIG.brandName}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        {SITE_CONFIG.brandName} is an independent academic formatting tool built for
        graduate students, doctoral candidates, and researchers preparing theses,
        dissertations, and research papers in Microsoft Word (<code>.docx</code>).
      </p>

      <div className="mt-8 space-y-6 rounded-lg border border-[#e5e4df] bg-white p-6 text-sm leading-relaxed text-[#4b5563]">
        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            What {SITE_CONFIG.brandName} does
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} checks and updates layout and typography rules—such as
            paper size, margins, body fonts, line spacing, heading hierarchy, reference
            indentation, and footer page numbering—directly inside your browser.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            Preserving your original research
          </h2>
          <p className="mt-1.5">
            Your manuscript text, citations, tables, figures, footnotes, and mathematical
            equations are preserved. {SITE_CONFIG.brandName} never rewrites or alters
            your academic content, and every download is saved as a separate Word file so
            your original document remains untouched.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            Independent status &amp; limitations
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} is independent software and is not affiliated with,
            sponsored by, or endorsed by any university. Automated checks do not
            guarantee institutional acceptance; you must still open your formatted file
            in Microsoft Word to update dynamic lists (such as your Table of Contents)
            and perform a final visual review against your department&apos;s guidelines.
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/thesis-formatter/"
          className="inline-flex items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/university-thesis-formatting/"
          className="inline-flex items-center rounded-md border border-[#d1d5db] bg-white px-5 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#f9fafb]"
        >
          View university guidelines
        </Link>
      </div>
    </div>
  );
}
