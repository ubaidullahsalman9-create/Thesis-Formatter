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
        Academic document formatter
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        ThesisAlign updates your Word document&apos;s layout and styles directly
        while keeping your text, tables, images, equations, footnotes, and citations
        intact.
      </p>

      <div className="mt-8 space-y-4 rounded-lg border border-[#e5e4df] bg-white p-6 text-sm text-[#4b5563]">
        <h2 className="text-base font-semibold text-[#111827]">
          What ThesisAlign handles
        </h2>
        <p>• Page setup: US Letter and A4 dimensions, standard and binding margins, and title-page top margins.</p>
        <p>• Body text: Font family, font size, alignment, line spacing, paragraph spacing, and indentation.</p>
        <p>• Academic sections: Heading 1–3 hierarchy, abstracts, captions, and reference hanging indents.</p>
        <p>• Page numbering: Footer page numbers with Roman numeral front matter and Arabic main chapters.</p>
        <p className="pt-2 text-xs text-[#6b7280]">
          Note: Dynamic Word fields such as Table of Contents, List of Figures, and List
          of Tables must be updated in Microsoft Word (Ctrl+A then F9) after downloading.
        </p>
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
