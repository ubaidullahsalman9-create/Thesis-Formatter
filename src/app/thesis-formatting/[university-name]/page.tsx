import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { UNIVERSITY_PRESETS, getPresetBySlug } from "@/engine/presets";
import { SITE_CONFIG } from "@/config/site";

export function generateStaticParams() {
  return UNIVERSITY_PRESETS.filter(
    (p) =>
      p.slug !== "penn-state" &&
      p.slug !== "uw-madison" &&
      p.slug !== "uiuc" &&
      p.slug !== "university-of-minnesota"
  ).map((p) => ({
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
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="text-xs text-[#64748b]">
        <Link href="/" className="hover:text-[#0f172a]">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/university-thesis-formatting/" className="hover:text-[#0f172a]">
          Universities
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-[#0f172a]">
          {preset.abbreviation || preset.universityName}
        </span>
      </nav>

      <div className="mt-5 flex flex-col justify-between gap-6 border-b border-[#e2e8f0] pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            {preset.universityName} Thesis &amp; Dissertation Formatting
          </h1>
          <p className="mt-2.5 text-sm text-[#334155]">
            {preset.graduateSchool || preset.department}
            {preset.degreeProgram ? ` · ${preset.degreeProgram}` : ""}
          </p>
        </div>
        <Link
          href={`/thesis-formatter/?preset=${preset.id}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Key Requirements Table */}
      <section className="mt-8">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Formatting requirements overview
        </h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[#e2e8f0]">
                <tr>
                  <th className="w-44 bg-[#f8fafc] px-5 py-3.5 font-semibold text-[#0f172a]">
                    Paper size
                  </th>
                  <td className="px-5 py-3.5 text-[#334155]">
                    {rules.page.size === "Letter"
                      ? 'US Letter (8.5" × 11")'
                      : rules.page.size}{" "}
                    ({rules.page.orientation})
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8fafc] px-5 py-3.5 font-semibold text-[#0f172a]">
                    Margins
                  </th>
                  <td className="px-5 py-3.5 text-[#334155]">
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
                  <th className="bg-[#f8fafc] px-5 py-3.5 font-semibold text-[#0f172a]">
                    Body typography
                  </th>
                  <td className="px-5 py-3.5 text-[#334155]">
                    {rules.body.allowedFontFamilies &&
                    rules.body.allowedFontFamilies.length > 1
                      ? rules.body.allowedFontFamilies.join(", ")
                      : rules.body.fontFamily}{" "}
                    ·{" "}
                    {rules.body.minFontSizePt &&
                    rules.body.maxFontSizePt &&
                    rules.body.minFontSizePt !== rules.body.maxFontSizePt
                      ? `${rules.body.minFontSizePt}–${rules.body.maxFontSizePt} pt`
                      : `${rules.body.fontSizePt} pt`}{" "}
                    · {rules.body.lineSpacing}x line spacing · {rules.body.alignment}{" "}
                    aligned
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8fafc] px-5 py-3.5 font-semibold text-[#0f172a]">
                    Headings
                  </th>
                  <td className="px-5 py-3.5 text-[#334155]">
                    Heading 1: {rules.headings.h1.fontSizePt} pt
                    {rules.headings.h1.bold ? " Bold" : " Regular"}
                    {rules.headings.h1.uppercase ? " (ALL CAPS)" : ""} · Heading 2:{" "}
                    {rules.headings.h2.fontSizePt} pt · Heading 3:{" "}
                    {rules.headings.h3.fontSizePt} pt
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#f8fafc] px-5 py-3.5 font-semibold text-[#0f172a]">
                    Page numbering
                  </th>
                  <td className="px-5 py-3.5 text-[#334155]">
                    {rules.pageNumbering.preliminaryFormat === "decimal"
                      ? "Continuous Arabic numerals (1, 2, 3...) throughout"
                      : "Lowercase Roman numerals (i, ii, iii...) for preliminary pages; Arabic numerals (1, 2, 3...) starting Chapter 1"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Supported Corrections vs Manual Checks */}
      {preset.requirementMatrix.length > 0 && (
        <section className="mt-8">
          <h2 className="font-heading text-xl font-bold text-[#0f172a]">
            What is automated vs. checked in Word
          </h2>
          <div className="mt-4 divide-y divide-[#e2e8f0] rounded-xl border border-[#e2e8f0] bg-white">
            {preset.requirementMatrix.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-semibold text-[#0f172a]">{item.label}:</span>{" "}
                  <span className="text-[#334155]">{item.requirement}</span>
                </div>
                <span className="self-start rounded-md bg-[#f1f5f9] px-2.5 py-1 text-xs font-medium text-[#334155]">
                  {supportLabel[item.support] || item.support}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Official Sources & Notes */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6 text-sm">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Official university resources
          </h2>
          <p className="mt-2 text-xs text-[#64748b]">
            Source: {preset.officialSource}
            {preset.verifiedAt ? ` (Verified ${preset.verifiedAt})` : ""}
          </p>
          <div className="mt-4 flex flex-col gap-2.5 text-xs font-semibold">
            {preset.officialSourceUrl && (
              <a
                href={preset.officialSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
              >
                Read official formatting guidelines <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {preset.officialTemplateUrl && (
              <a
                href={preset.officialTemplateUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#4338ca] hover:underline"
              >
                Download official Word templates <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-white p-6 text-sm">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Important notes &amp; limitations
          </h2>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#334155]">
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
      <section className="mt-8 rounded-xl border border-[#e2e8f0] bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-[#0f172a]">
          Frequently asked questions
        </h2>
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <h3 className="font-semibold text-[#0f172a]">
              Is ThesisAlign affiliated with {preset.universityName}?
            </h3>
            <p className="mt-1 text-[#334155]">
              No. ThesisAlign is an independent formatting tool. Rules are based on
              publicly available graduate school guidelines, and you should always
              verify your final document against your department&apos;s latest checklist.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0f172a]">
              What should I do after downloading my formatted Word file?
            </h3>
            <p className="mt-1 text-[#334155]">
              Open the downloaded file in Microsoft Word, press <code>Ctrl+A</code> then{" "}
              <code>F9</code> to update any Table of Contents or list fields, and perform
              a final visual check before exporting to PDF for submission.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
