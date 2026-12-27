import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RESOURCE_GUIDES } from "@/data/resources";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Thesis & Dissertation Formatting Resources",
  description:
    "Practical Microsoft Word guides for thesis and dissertation formatting: margins, Roman and Arabic page numbering, tables of contents, headings, and submission checklists.",
  alternates: { canonical: "/resources/" },
};

const GUIDE_CATEGORIES: Record<string, string> = {
  "how-to-format-a-thesis-in-word": "Word Setup",
  "thesis-formatting-guide": "Core Guidelines",
  "thesis-page-numbering": "Pagination",
  "dissertation-page-numbering": "Pagination",
  "thesis-margins": "Page Layout",
  "thesis-table-of-contents": "Lists & Fields",
  "thesis-heading-format": "Typography & Structure",
  "thesis-title-page": "Front Matter",
  "thesis-formatting-checklist": "Checklists",
  "dissertation-formatting-checklist": "Checklists",
};

export default function ResourcesHubPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
          Thesis &amp; dissertation formatting guides
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#334155]">
          Step-by-step Microsoft Word instructions and checklists for formatting your
          thesis or dissertation. Always check your university&apos;s official handbook
          first, as institutional rules take precedence over general guidance.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {RESOURCE_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/resources/${guide.slug}/`}
            className="group flex h-full flex-col justify-between rounded-xl border border-[#e2e8f0] bg-white p-6 transition-all hover:border-[#4338ca] hover:shadow-xs"
          >
            <div>
              <span className="inline-block rounded-md bg-[#eef2ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#4338ca]">
                {GUIDE_CATEGORIES[guide.slug] || "Guide"}
              </span>
              <h2 className="mt-3 font-heading text-base font-semibold text-[#0f172a] group-hover:text-[#4338ca]">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                {guide.summary}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#4338ca]">
              Read guide
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex flex-col justify-between gap-4 rounded-xl border border-[#e2e8f0] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Want to check your document automatically?
          </h2>
          <p className="mt-1 text-sm text-[#334155]">
            Upload your Word (.docx) thesis to {SITE_CONFIG.brandName} to inspect
            margins, fonts, spacing, and headings.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/thesis-formatting-checker/"
            className="rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-xs font-semibold text-[#0f172a] hover:bg-[#f8fafc]"
          >
            Check formatting
          </Link>
          <Link
            href="/thesis-formatter/"
            className="rounded-lg bg-[#4338ca] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3730a3]"
          >
            Format my thesis
          </Link>
        </div>
      </div>
    </div>
  );
}
