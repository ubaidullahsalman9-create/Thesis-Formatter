import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { UNIVERSITY_PRESETS } from "@/engine/presets";
import { HomeInteractiveDemo } from "@/components/HomeInteractiveDemo";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute: `Online Thesis & Dissertation Formatter | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Format your thesis or dissertation according to university requirements. Check margins, headings, fonts, spacing, and page numbering with ThesisAlign.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const usUniversities = UNIVERSITY_PRESETS.filter((p) => p.country === "United States");

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.baseUrl,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    description:
      "Online thesis and dissertation formatter for Microsoft Word (.docx) documents. Checks and formats margins, fonts, spacing, headings, and page numbering privately on your device.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Will ThesisAlign change my writing or citations?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. ThesisAlign only updates layout and formatting properties such as margins, fonts, spacing, headings, and page numbers. Your research text, figures, tables, equations, and citations are never altered.",
        },
      },
      {
        "@type": "Question",
        name: "Is my document uploaded to a server?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. All checks and formatting happen locally on your device inside your browser. When you close or reset the page, your document is cleared from memory.",
        },
      },
      {
        "@type": "Question",
        name: "Do I still need to check the file in Microsoft Word?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. When you open your formatted document in Word, you should update any Table of Contents, List of Figures, or List of Tables fields and do a final visual check before converting to PDF for submission.",
        },
      },
      {
        "@type": "Question",
        name: "What if my university is not listed yet?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "You can upload your university's guideline PDF or official Word template to extract its rules, or configure your exact margins, fonts, and spacing manually in the formatter.",
        },
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Section */}
      <section className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-6">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
              Online Thesis &amp; Dissertation Formatter
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#334155] sm:text-lg">
              Format your thesis or dissertation according to your university&apos;s
              requirements, without spending hours adjusting your Word document.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/thesis-formatter/"
                className="inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#3730a3] active:bg-[#312e81]"
              >
                Format my thesis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/thesis-formatting-checker/"
                className="inline-flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-5 py-3 text-sm font-semibold text-[#0f172a] transition-colors hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
              >
                Check formatting
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-2.5 text-sm text-[#334155] sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#4338ca]" />
                Works with Microsoft Word (.docx)
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#4338ca]" />
                Preserves equations, tables, and images
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#4338ca]" />
                Keeps your original file untouched
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#4338ca]" />
                Free to use with no account required
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HomeInteractiveDemo />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
            Format your thesis in three simple steps
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155] sm:text-base">
            Upload your manuscript, choose your university guidelines, and download a
            cleanly formatted Word document while keeping your original file untouched.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
            <p className="text-xs font-semibold text-[#4338ca]">Step 1</p>
            <h3 className="mt-2 font-heading text-base font-semibold text-[#0f172a]">
              Add your document
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#334155]">
              Select your Word (.docx) thesis or dissertation to inspect margins,
              typography, headings, and page numbering.
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
            <p className="text-xs font-semibold text-[#4338ca]">Step 2</p>
            <h3 className="mt-2 font-heading text-base font-semibold text-[#0f172a]">
              Choose formatting requirements
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#334155]">
              Pick a verified US university preset, extract rules from your
              department&apos;s guideline PDF or Word template, or set rules manually.
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
            <p className="text-xs font-semibold text-[#4338ca]">Step 3</p>
            <h3 className="mt-2 font-heading text-base font-semibold text-[#0f172a]">
              Review &amp; download
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#334155]">
              Inspect the formatting report and preview, apply fixes, and download a
              separate Word file with a clear checklist for final verification in Word.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Universities */}
      <section className="border-y border-[#e2e8f0] bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
                Built for graduate school standards
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#334155] sm:text-base">
                Start with verified guidelines for leading US universities, or bring your
                own department template or handbook.
              </p>
            </div>
            <Link
              href="/university-thesis-formatting/"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#4338ca] hover:text-[#3730a3] hover:underline"
            >
              View university directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {usUniversities.map((preset) => (
              <Link
                key={preset.id}
                href={`/thesis-formatting/${preset.slug}/`}
                className="group flex flex-col justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-5 transition-all hover:border-[#4338ca] hover:bg-white hover:shadow-xs"
              >
                <div>
                  <p className="font-heading text-sm font-semibold text-[#0f172a] group-hover:text-[#4338ca]">
                    {preset.universityName}
                  </p>
                  <p className="mt-1.5 text-xs text-[#64748b]">{preset.degreeProgram}</p>
                </div>
                <span className="mt-4 text-xs font-medium text-[#4338ca]">
                  View guidelines →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities & Privacy */}
      <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0f172a]">
              Formatting capabilities
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
                <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                  Page setup &amp; margins
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  US Letter or A4 sizing, standard and binding margins, and title-page
                  top margins.
                </p>
              </div>
              <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
                <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                  Typography &amp; spacing
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  Body fonts, font sizes, line spacing, paragraph spacing, and
                  first-line indentation.
                </p>
              </div>
              <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
                <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                  Academic structure
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  Chapter headings, subheadings, abstracts, captions, and reference
                  hanging indents.
                </p>
              </div>
              <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
                <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                  Page numbering
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  Footer page numbers with Roman numeral front matter and Arabic main
                  chapters.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-6 lg:col-span-5 lg:p-7">
            <h2 className="font-heading text-xl font-bold text-[#0f172a]">
              Document integrity &amp; privacy
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#334155]">
              Your thesis or dissertation represents years of original research.
              ThesisAlign processes your document directly inside your browser—your
              manuscript is not uploaded to application servers or sent to external AI
              services.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#334155]">
              Every edit is written to a separate Word file so your original manuscript
              remains untouched, and your tables, equations, images, and citations stay
              intact.
            </p>
            <div className="mt-5 border-t border-[#e2e8f0] pt-4 text-xs font-medium">
              <Link href="/privacy-policy/" className="text-[#4338ca] hover:underline">
                Read our Privacy Policy →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-[#e2e8f0] bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0f172a]">
            Frequently asked questions
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                Will ThesisAlign change my writing or citations?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                No. It only updates layout and formatting properties such as margins,
                fonts, spacing, headings, and page numbers. Your research text, figures,
                tables, equations, and citations are never altered.
              </p>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                Is my document uploaded to a server?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                No. All checks and formatting happen locally on your device. When you
                close or reset the page, your document is cleared from memory.
              </p>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                Do I still need to check the file in Microsoft Word?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Yes. When you open your formatted document in Word, you should update any
                Table of Contents, List of Figures, or List of Tables fields and do a
                final visual check before converting to PDF for submission.
              </p>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-sm font-semibold text-[#0f172a]">
                What if my university is not listed yet?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                You can upload your university&apos;s guideline PDF or official Word
                template to extract its rules, or configure your exact margins, fonts,
                and spacing manually in the formatter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-[#172554] p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white">
              Ready to format your manuscript?
            </h2>
            <p className="mt-1.5 text-sm text-[#cbd5e1]">
              Upload your Word document or try the formatter with a sample thesis.
            </p>
          </div>
          <Link
            href="/thesis-formatter/"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338ca] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3730a3]"
          >
            Format my thesis
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
