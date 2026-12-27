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
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        Academic document formatter for Word (.docx)
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        ThesisAlign updates your Word document&apos;s layout, styles, and section
        properties directly in your browser while keeping your text, tables, images,
        equations, footnotes, and citations intact.
      </p>

      <div className="mt-8 overflow-hidden rounded-lg border border-[#e5e4df] bg-white">
        <div className="border-b border-[#e5e4df] px-6 py-4">
          <h2 className="text-base font-semibold text-[#111827]">
            Automated formatting vs. manual Word verification
          </h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#faf9f6] text-xs uppercase text-[#6b7280]">
            <tr>
              <th className="px-6 py-3">Document element</th>
              <th className="px-6 py-3">What ThesisAlign handles</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e4df] text-[#4b5563]">
            <tr>
              <td className="px-6 py-3 font-medium text-[#111827]">Page setup</td>
              <td className="px-6 py-3">
                US Letter and A4 dimensions, standard and gutter margins, and
                title-page top margins.
              </td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-medium text-[#111827]">Body text</td>
              <td className="px-6 py-3">
                Font family, font size, alignment, line spacing, paragraph spacing, and
                first-line indentation.
              </td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-medium text-[#111827]">
                Academic sections
              </td>
              <td className="px-6 py-3">
                Heading 1–3 hierarchy, abstracts, figure/table captions, and reference
                hanging indents.
              </td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-medium text-[#111827]">Page numbering</td>
              <td className="px-6 py-3">
                Footer page-number fields with Roman numeral front matter and Arabic
                main chapters.
              </td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-medium text-[#111827]">
                Verify in Word
              </td>
              <td className="px-6 py-3">
                Updating TOC/LOF/LOT fields (<code>Ctrl+A</code> then <code>F9</code>),
                visual page breaks, and PDF accessibility tags.
              </td>
            </tr>
          </tbody>
        </table>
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
          View university directory
        </Link>
      </div>
    </div>
  );
}
