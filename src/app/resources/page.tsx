import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RESOURCE_GUIDES } from "@/data/resources";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Thesis & Dissertation Formatting Resources | ${SITE_CONFIG.brandName}`,
  description:
    "Practical Microsoft Word guides for thesis and dissertation formatting: margins, Roman and Arabic page numbering, tables of contents, headings, and submission checklists.",
  alternates: { canonical: "/resources/" },
};

export default function ResourcesHubPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
          Thesis &amp; dissertation formatting guides
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b5563]">
          Step-by-step Microsoft Word instructions and checklists for formatting your
          thesis or dissertation. Always check your university&apos;s official handbook
          first, as institutional rules take precedence over general guidance.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {RESOURCE_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/resources/${guide.slug}/`}
            className="group flex flex-col justify-between rounded-lg border border-[#e5e4df] bg-white p-5 hover:border-[#1e3a5f] transition-colors"
          >
            <div>
              <h2 className="text-base font-semibold text-[#111827] group-hover:text-[#1e3a5f]">
                {guide.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4b5563]">
                {guide.summary}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#1e3a5f]">
              Read guide
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex flex-col justify-between gap-4 rounded-lg border border-[#e5e4df] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#111827]">
            Want to check your document automatically?
          </h2>
          <p className="mt-1 text-sm text-[#4b5563]">
            Upload your Word (.docx) thesis to {SITE_CONFIG.brandName} to inspect
            margins, fonts, spacing, and headings.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/thesis-formatting-checker/"
            className="rounded-md border border-[#d1d5db] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#f9fafb]"
          >
            Check formatting
          </Link>
          <Link
            href="/thesis-formatter/"
            className="rounded-md bg-[#1e3a5f] px-4 py-2 text-xs font-medium text-white hover:bg-[#152b47]"
          >
            Format my thesis
          </Link>
        </div>
      </div>
    </div>
  );
}
