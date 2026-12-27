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

      <section className="border-t border-[#e2e8f0] bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <div className="max-w-3xl">
            <h2 className="font-heading text-2xl font-bold text-[#0f172a]">
              What the formatting checker inspects
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              Before you submit to your graduate school or convert to PDF, ThesisAlign
              compares your Word (<code>.docx</code>) document against your chosen
              university or custom rules and separates automated fixes from manual Word
              checks.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-base font-semibold text-[#0f172a]">
                Supported automated checks
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#334155]">
                <li>• Page dimensions (US Letter vs. A4) and section margins</li>
                <li>• Body font family, font size, alignment, and line spacing</li>
                <li>• Paragraph spacing before/after and first-line indentation</li>
                <li>• Heading 1–3 styles and capitalization rules</li>
                <li>• Reference list hanging indentation (0.5&quot;)</li>
                <li>• Footer page-number fields and section numbering types</li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-base font-semibold text-[#0f172a]">
                How results are classified
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                <strong className="text-[#0f172a]">Example:</strong> If your manuscript
                has 0.85&quot; left margins instead of 1.0&quot;, the checker flags the
                exact mismatch and lets you click{" "}
                <strong>Fix my formatting issues</strong> to apply the correction
                without re-uploading.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                <strong className="text-[#0f172a]">Limitations:</strong> Items such as
                printed binding tolerances, signature approvals, visual widow/orphan
                breaks, and PDF accessibility tags are marked as manual Word checks
                rather than falsely reported as passed.
              </p>
            </div>
          </div>

          <div className="mt-10 max-w-3xl">
            <h3 className="font-heading text-lg font-semibold text-[#0f172a]">
              Formatting checker FAQs
            </h3>
            <dl className="mt-4 space-y-5 text-sm leading-relaxed text-[#334155]">
              <div>
                <dt className="font-semibold text-[#0f172a]">
                  Is the formatting checker free to use?
                </dt>
                <dd className="mt-1">
                  Yes. Document analysis and the formatting issue report are free, with
                  no account required.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0f172a]">
                  Does passing all automated checks guarantee university approval?
                </dt>
                <dd className="mt-1">
                  No. ThesisAlign is an independent formatting tool. Always review the
                  flagged manual checks in Microsoft Word against your{" "}
                  <Link
                    href="/resources/thesis-formatting-checklist/"
                    className="font-semibold text-[#4338ca] hover:underline"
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
