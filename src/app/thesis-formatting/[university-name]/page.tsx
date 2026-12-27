import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { UNIVERSITY_PRESETS, getPresetBySlug } from "@/engine/presets";

import { SITE_CONFIG } from "@/config/site";

export function generateStaticParams() {
  return UNIVERSITY_PRESETS.map((p) => ({
    "university-name": p.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "university-name": string }>;
}): Promise<Metadata> {
  const { "university-name": slug } = await params;
  const preset = getPresetBySlug(slug);
  if (!preset) return { title: "Formatting Guide Not Found" };
  return {
    title: `${preset.universityName} Thesis & Dissertation Formatting`,
    description: `${preset.universityName} (${preset.degreeProgram || "Graduate"}) formatting guide: margins, fonts, spacing, page numbering, and official graduate school links.`,
    alternates: { canonical: `/thesis-formatting/${preset.slug}/` },
  };
}

export default async function UniversityPresetDetailPage({
  params,
}: {
  params: Promise<{ "university-name": string }>;
}) {
  const { "university-name": slug } = await params;
  const preset = getPresetBySlug(slug);
  if (!preset) notFound();

  const { rules } = preset;

  const supportLabel: Record<string, string> = {
    auto_correct: "Automated",
    check_only: "Checked",
    manual_review: "Verify in Word",
    unsupported: "Manual only",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_CONFIG.baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Universities",
        item: `${SITE_CONFIG.baseUrl}/university-thesis-formatting/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: preset.universityName,
        item: `${SITE_CONFIG.baseUrl}/thesis-formatting/${preset.slug}/`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="text-xs text-[#6b7280]">
        <Link href="/" className="hover:text-[#111827]">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/university-thesis-formatting/" className="hover:text-[#111827]">
          Universities
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-[#111827] font-medium">{preset.abbreviation || preset.universityName}</span>
      </nav>

      <div className="mt-4 flex flex-col justify-between gap-6 border-b border-[#e5e4df] pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            {preset.universityName} Thesis &amp; Dissertation Formatting
          </h1>
          <p className="mt-2 text-sm text-[#4b5563]">
            {preset.graduateSchool || preset.department}
            {preset.degreeProgram ? ` · ${preset.degreeProgram}` : ""}
          </p>
        </div>
        <Link
          href={`/thesis-formatter/?preset=${preset.id}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Key Requirements Table */}
      <section className="mt-8">
        <h2 className="font-editorial text-xl font-semibold text-[#111827]">
          Formatting requirements overview
        </h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-[#e5e4df] bg-white">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-[#e5e4df]">
              <tr>
                <th className="w-44 bg-[#faf9f6] px-4 py-3 font-medium text-[#111827]">
                  Paper size
                </th>
                <td className="px-4 py-3 text-[#4b5563]">
                  {rules.page.size === "Letter" ? "US Letter (8.5\" × 11\")" : rules.page.size} (
                  {rules.page.orientation})
                </td>
              </tr>
              <tr>
                <th className="bg-[#faf9f6] px-4 py-3 font-medium text-[#111827]">
                  Margins
                </th>
                <td className="px-4 py-3 text-[#4b5563]">
                  Top {rules.page.margins.topInches}&quot;, Bottom{" "}
                  {rules.page.margins.bottomInches}&quot;, Left{" "}
                  {rules.page.margins.leftInches}&quot;, Right{" "}
                  {rules.page.margins.rightInches}&quot;
                  {rules.page.margins.titlePageTopMarginInches
                    ? ` (${rules.page.margins.titlePageTopMarginInches}" top margin on title page)`
                    : ""}
                </td>
              </tr>
              <tr>
                <th className="bg-[#faf9f6] px-4 py-3 font-medium text-[#111827]">
                  Body typography
                </th>
                <td className="px-4 py-3 text-[#4b5563]">
                  {rules.body.allowedFontFamilies && rules.body.allowedFontFamilies.length > 1
                    ? rules.body.allowedFontFamilies.join(", ")
                    : rules.body.fontFamily}{" "}
                  ·{" "}
                  {rules.body.minFontSizePt &&
                  rules.body.maxFontSizePt &&
                  rules.body.minFontSizePt !== rules.body.maxFontSizePt
                    ? `${rules.body.minFontSizePt}–${rules.body.maxFontSizePt} pt`
                    : `${rules.body.fontSizePt} pt`}{" "}
                  · {rules.body.lineSpacing}x line spacing · {rules.body.alignment} aligned
                </td>
              </tr>
              <tr>
                <th className="bg-[#faf9f6] px-4 py-3 font-medium text-[#111827]">
                  Headings
                </th>
                <td className="px-4 py-3 text-[#4b5563]">
                  Heading 1: {rules.headings.h1.fontSizePt} pt
                  {rules.headings.h1.bold ? " Bold" : " Regular"}
                  {rules.headings.h1.uppercase ? " (ALL CAPS)" : ""} · Heading 2:{" "}
                  {rules.headings.h2.fontSizePt} pt · Heading 3:{" "}
                  {rules.headings.h3.fontSizePt} pt
                </td>
              </tr>
              <tr>
                <th className="bg-[#faf9f6] px-4 py-3 font-medium text-[#111827]">
                  Page numbering
                </th>
                <td className="px-4 py-3 text-[#4b5563]">
                  {rules.pageNumbering.preliminaryFormat === "decimal"
                    ? "Continuous Arabic numerals (1, 2, 3...) throughout"
                    : "Lowercase Roman numerals (i, ii, iii...) for preliminary pages; Arabic numerals (1, 2, 3...) starting Chapter 1"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Supported Corrections vs Manual Checks */}
      {preset.requirementMatrix.length > 0 && (
        <section className="mt-8">
          <h2 className="font-editorial text-xl font-semibold text-[#111827]">
            What is automated vs. checked in Word
          </h2>
          <div className="mt-4 divide-y divide-[#e5e4df] rounded-lg border border-[#e5e4df] bg-white">
            {preset.requirementMatrix.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between gap-2 px-4 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-medium text-[#111827]">{item.label}:</span>{" "}
                  <span className="text-[#4b5563]">{item.requirement}</span>
                </div>
                <span className="self-start rounded bg-[#f3f2ee] px-2 py-0.5 text-xs font-medium text-[#4b5563]">
                  {supportLabel[item.support] || item.support}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Official Sources & Notes */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-[#e5e4df] bg-white p-5 text-sm">
          <h2 className="font-semibold text-[#111827]">Official university resources</h2>
          <p className="mt-2 text-xs text-[#4b5563]">
            Source: {preset.officialSource}
            {preset.verifiedAt ? ` (Verified ${preset.verifiedAt})` : ""}
          </p>
          <div className="mt-3 flex flex-col gap-2 text-xs font-medium">
            {preset.officialSourceUrl && (
              <a
                href={preset.officialSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#1e3a5f] hover:underline"
              >
                Read official formatting guidelines <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {preset.officialTemplateUrl && (
              <a
                href={preset.officialTemplateUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#1e3a5f] hover:underline"
              >
                Download official Word templates <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#e5e4df] bg-white p-5 text-sm">
          <h2 className="font-semibold text-[#111827]">Important notes &amp; limitations</h2>
          <ul className="mt-2 space-y-1.5 text-xs text-[#4b5563]">
            {preset.notes.map((n, i) => (
              <li key={i}>• {n}</li>
            ))}
            {preset.unsupportedRequirements.slice(0, 2).map((u, i) => (
              <li key={`u-${i}`}>• Requires manual check: {u}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-8 rounded-lg border border-[#e5e4df] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[#111827]">
          Frequently asked questions
        </h2>
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <h3 className="font-medium text-[#111827]">
              Is ThesisAlign affiliated with {preset.universityName}?
            </h3>
            <p className="mt-1 text-[#4b5563]">
              No. ThesisAlign is an independent formatting tool. Rules are based on
              publicly available graduate school guidelines, and you should always
              verify your final document against your department&apos;s latest checklist.
            </p>
          </div>
          <div>
            <h3 className="font-medium text-[#111827]">
              What should I do after downloading my formatted Word file?
            </h3>
            <p className="mt-1 text-[#4b5563]">
              Open the downloaded file in Microsoft Word, press Ctrl+A then F9 to update
              any Table of Contents or list fields, and perform a final visual check
              before exporting to PDF for submission.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
