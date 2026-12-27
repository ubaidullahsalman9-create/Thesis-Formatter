import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UNIVERSITY_PRESETS } from "@/engine/presets";
import { UniversityDirectoryClient } from "@/components/UniversityDirectoryClient";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute: `University Thesis Formatting Guidelines | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Browse verified US graduate school thesis and dissertation formatting guidelines, or upload your own department template or guideline PDF with ThesisAlign.",
  alternates: { canonical: "/university-thesis-formatting/" },
};

export default function UniversityThesisFormattingPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
          University thesis formatting guidelines
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#334155]">
          Select your university to review its graduate school formatting requirements
          and format your Word document. ThesisAlign is independent software and is
          not affiliated with any listed institution.
        </p>
      </div>

      <UniversityDirectoryClient presets={UNIVERSITY_PRESETS} />

      <div className="mt-10 flex flex-col justify-between gap-4 rounded-xl border border-[#e2e8f0] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Don&apos;t see your university?
          </h2>
          <p className="mt-1 text-sm text-[#334155]">
            Upload your department&apos;s guideline PDF or official Word template, or
            configure your margins and typography manually.
          </p>
        </div>
        <Link
          href="/thesis-formatter/"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
