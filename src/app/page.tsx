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
      <section className="border-b border-[#e5e4df] bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[#111827] sm:text-5xl leading-[1.12]">
              Online Thesis &amp; Dissertation Formatter
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-[#4b5563]">
              Format your thesis or dissertation according to your university&apos;s
              requirements, without spending hours adjusting your Word document.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/thesis-formatter/"
                className="inline-flex items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-3 text-sm font-medium text-white hover:bg-[#152b47] transition-colors"
              >
                Format my thesis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/thesis-formatting-checker/"
                className="inline-flex items-center gap-2 rounded-md border border-[#d1d5db] bg-white px-5 py-3 text-sm font-medium text-[#111827] hover:bg-[#f9fafb] transition-colors"
              >
                Check formatting
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-2 text-sm text-[#4b5563] sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#1e3a5f]" />
                Works with Microsoft Word (.docx)
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#1e3a5f]" />
                Preserves equations, tables, and images
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#1e3a5f]" />
                Keeps your original file untouched
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#1e3a5f]" />
                Free to use with no account required
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HomeInteractiveDemo />
          </div>
        </div>
      </section>

      {/* Three-Step Workflow */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
            Format your thesis in three simple steps
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Upload your manuscript, choose your university guidelines, and download a
            cleanly formatted Word document while keeping your original file untouched.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-[#e5e4df] bg-white p-6">
            <span className="text-xs font-semibold tracking-wider text-[#1e3a5f]">
              01
            </span>
            <h3 className="mt-2 text-base font-semibold text-[#111827]">
              Add your document
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
              Choose your Word (.docx) thesis or dissertation to inspect margins,
              typography, headings, and page numbering.
            </p>
          </div>

          <div className="rounded-lg border border-[#e5e4df] bg-white p-6">
            <span className="text-xs font-semibold tracking-wider text-[#1e3a5f]">
              02
            </span>
            <h3 className="mt-2 text-base font-semibold text-[#111827]">
              Choose formatting requirements
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
              Select a verified US university preset, upload your department&apos;s
              guideline PDF or Word template, or set your own rules manually.
            </p>
          </div>

          <div className="rounded-lg border border-[#e5e4df] bg-white p-6">
            <span className="text-xs font-semibold tracking-wider text-[#1e3a5f]">
              03
            </span>
            <h3 className="mt-2 text-base font-semibold text-[#111827]">
              Review &amp; download
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
              See the difference before downloading a separate formatted Word file,
              alongside a clear checklist of any final items to verify in Word.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Universities */}
      <section className="border-y border-[#e5e4df] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                Built for graduate school standards
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#4b5563]">
                Start with verified guidelines for leading US universities, or bring your
                own department template or handbook.
              </p>
            </div>
            <Link
              href="/university-thesis-formatting/"
              className="text-sm font-medium text-[#1e3a5f] hover:underline"
            >
              View university directory →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {usUniversities.map((preset) => (
              <Link
                key={preset.id}
                href={`/thesis-formatting/${preset.slug}/`}
                className="group rounded-lg border border-[#e5e4df] bg-[#faf9f6] p-4 hover:border-[#1e3a5f] hover:bg-white transition-colors"
              >
                <p className="text-sm font-semibold text-[#111827] group-hover:text-[#1e3a5f]">
                  {preset.universityName}
                </p>
                <p className="mt-1 text-xs text-[#6b7280]">
                  {preset.degreeProgram}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities & Privacy */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
              What ThesisAlign handles for you
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#4b5563]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
                <span>
                  <strong className="text-[#111827]">Page setup &amp; margins:</strong> US
                  Letter or A4 sizing, standard and binding margins, and title-page top
                  margins.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
                <span>
                  <strong className="text-[#111827]">Typography &amp; spacing:</strong>{" "}
                  Body fonts, font sizes, line spacing, paragraph spacing, and first-line
                  indentation.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
                <span>
                  <strong className="text-[#111827]">Academic structure:</strong> Chapter
                  headings, subheadings, abstracts, captions, and reference hanging
                  indents.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a5f]" />
                <span>
                  <strong className="text-[#111827]">Page numbering:</strong> Footer page
                  numbers with Roman numeral front matter and Arabic main chapters.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-[#e5e4df] bg-white p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
              Your research stays private
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
              We know your thesis or dissertation represents years of original work.
              ThesisAlign runs entirely inside your browser—your manuscript is never
              uploaded to a server, stored in a database, or shared with third-party AI
              services.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
              Every edit is written to a new Word file so your original manuscript
              remains untouched, and your tables, equations, images, and citations stay
              intact.
            </p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-[#e5e4df] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            Frequently asked questions
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-[#e5e4df] p-5">
              <h3 className="text-sm font-semibold text-[#111827]">
                Will ThesisAlign change my writing or citations?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                No. It only updates layout and formatting properties such as margins,
                fonts, spacing, headings, and page numbers. Your research text, figures,
                tables, equations, and citations are never altered.
              </p>
            </div>

            <div className="rounded-lg border border-[#e5e4df] p-5">
              <h3 className="text-sm font-semibold text-[#111827]">
                Is my document uploaded to a server?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                No. All checks and formatting happen locally on your device. When you
                close or reset the page, your document is cleared from memory.
              </p>
            </div>

            <div className="rounded-lg border border-[#e5e4df] p-5">
              <h3 className="text-sm font-semibold text-[#111827]">
                Do I still need to check the file in Microsoft Word?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                Yes. When you open your formatted document in Word, you should update any
                Table of Contents, List of Figures, or List of Tables fields and do a
                final visual check before converting to PDF for submission.
              </p>
            </div>

            <div className="rounded-lg border border-[#e5e4df] p-5">
              <h3 className="text-sm font-semibold text-[#111827]">
                What if my university is not listed yet?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                You can upload your university&apos;s guideline PDF or official Word
                template to extract its rules, or configure your exact margins, fonts,
                and spacing manually in the formatter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-[#e5e4df] bg-[#1e3a5f] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-editorial text-2xl font-semibold">
              Ready to format your manuscript?
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              Upload your Word document or try the formatter with a sample thesis.
            </p>
          </div>
          <Link
            href="/thesis-formatter/"
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-medium text-[#1e3a5f] hover:bg-blue-50 transition-colors"
          >
            Format my thesis
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
