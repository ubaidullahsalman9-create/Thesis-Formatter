import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Academic Document Formatter for Word",
  description:
    "Learn how ThesisAlign formats academic Word documents, theses, and dissertations, and what to verify in Microsoft Word before submission.",
  alternates: { canonical: "/academic-document-formatter/" },
};

export default function AcademicDocumentFormatterPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
          Academic document formatter for Word (.docx)
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#334155]">
          ThesisAlign updates your Word document&apos;s layout, styles, and section
          properties directly in your browser while keeping your text, tables, images,
          equations, footnotes, and citations intact.
        </p>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <div className="border-b border-[#e2e8f0] px-6 py-4">
          <h2 className="font-heading text-base font-semibold text-[#0f172a]">
            Automated formatting vs. manual Word verification
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f8fafc] text-xs font-semibold uppercase text-[#64748b]">
              <tr>
                <th className="px-6 py-3">Document element</th>
                <th className="px-6 py-3">What ThesisAlign handles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-[#334155]">
              <tr>
                <td className="px-6 py-3.5 font-semibold text-[#0f172a]">Page setup</td>
                <td className="px-6 py-3.5">
                  US Letter and A4 dimensions, standard and gutter margins, and
                  title-page top margins.
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-[#0f172a]">Body text</td>
                <td className="px-6 py-3.5">
                  Font family, font size, alignment, line spacing, paragraph spacing, and
                  first-line indentation.
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-[#0f172a]">
                  Academic sections
                </td>
                <td className="px-6 py-3.5">
                  Heading 1–3 hierarchy, abstracts, figure/table captions, and reference
                  hanging indents.
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-[#0f172a]">
                  Page numbering
                </td>
                <td className="px-6 py-3.5">
                  Footer page-number fields with Roman numeral front matter and Arabic
                  main chapters.
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-[#0f172a]">
                  Verify in Word
                </td>
                <td className="px-6 py-3.5">
                  Updating TOC/LOF/LOT fields (<code>Ctrl+A</code> then <code>F9</code>),
                  visual page breaks, and PDF accessibility tags.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
          View university directory
        </Link>
      </div>
    </div>
  );
}
