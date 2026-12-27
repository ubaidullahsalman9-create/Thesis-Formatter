import type { Metadata } from "next";
import Link from "next/link";
import { WorkspaceApp } from "@/components/WorkspaceApp";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute: `Free Thesis Formatting Checker Online | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Check your Word (.docx) thesis for margin, paper size, font, line spacing, heading, and reference formatting issues privately with ThesisAlign.",
  alternates: { canonical: "/thesis-formatting-checker/" },
};

export default function ThesisFormattingCheckerPage() {
  return (
    <>
      <WorkspaceApp initialMode="checker" />

      <section className="border-t border-[#e5e4df] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            What the formatting checker inspects
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
            Before you submit to your graduate school or convert to PDF, ThesisAlign
            compares your Word (<code>.docx</code>) document against your chosen
            university or custom rules and separates automated fixes from manual Word
            checks.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="rounded-lg border border-[#e5e4df] bg-[#faf9f6] p-5">
              <h3 className="text-sm font-semibold text-[#111827]">
                Supported automated checks
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#4b5563]">
                <li>• Page dimensions (US Letter vs. A4) and section margins</li>
                <li>• Body font family, font size, alignment, and line spacing</li>
                <li>• Paragraph spacing before/after and first-line indentation</li>
                <li>• Heading 1–3 styles and capitalization rules</li>
                <li>• Reference list hanging indentation (0.5&quot;)</li>
                <li>• Footer page-number fields and section numbering types</li>
              </ul>
            </div>

            <div className="rounded-lg border border-[#e5e4df] bg-[#faf9f6] p-5">
              <h3 className="text-sm font-semibold text-[#111827]">
                How results are classified
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4b5563]">
                <strong className="text-[#111827]">Example:</strong> If your manuscript
                has 0.85&quot; left margins instead of 1.0&quot;, the checker flags the
                exact mismatch and lets you click{" "}
                <strong>Fix my formatting issues</strong> to apply the correction without
                re-uploading.
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#4b5563]">
                <strong className="text-[#111827]">Limitations:</strong> Items such as
                printed binding tolerances, signature approvals, visual widow/orphan
                breaks, and PDF accessibility tags are marked as manual Word checks
                rather than falsely reported as passed.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-base font-semibold text-[#111827]">
              Formatting checker FAQs
            </h3>
            <dl className="mt-3 space-y-4 text-xs leading-relaxed text-[#4b5563]">
              <div>
                <dt className="font-semibold text-[#111827]">
                  Is the formatting checker free to use?
                </dt>
                <dd className="mt-1">
                  Yes. Document analysis and the formatting issue report are free, with no
                  account required.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#111827]">
                  Does passing all automated checks guarantee university approval?
                </dt>
                <dd className="mt-1">
                  No. ThesisAlign is an independent formatting tool. Always review the
                  flagged manual checks in Microsoft Word against your{" "}
                  <Link
                    href="/resources/thesis-formatting-checklist/"
                    className="font-medium text-[#1e3a5f] hover:underline"
                  >
                    thesis formatting checklist
                  </Link>{" "}
                  before submitting.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
