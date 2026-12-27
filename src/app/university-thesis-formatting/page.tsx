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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
          University thesis formatting guidelines
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b5563]">
          Select your university to review its graduate school formatting requirements
          and format your Word document. ThesisAlign is independent software and is
          not affiliated with any listed institution.
        </p>
      </div>

      <UniversityDirectoryClient presets={UNIVERSITY_PRESETS} />

      <div className="mt-10 rounded-lg border border-[#e5e4df] bg-white p-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#111827]">
            Don&apos;t see your university?
          </h2>
          <p className="mt-1 text-sm text-[#4b5563]">
            Upload your department&apos;s guideline PDF or official Word template, or
            configure your margins and typography manually.
          </p>
        </div>
        <Link
          href="/thesis-formatter/"
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#1e3a5f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
