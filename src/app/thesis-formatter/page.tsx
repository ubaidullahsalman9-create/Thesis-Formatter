import type { Metadata } from "next";
import Link from "next/link";
import { WorkspaceApp } from "@/components/WorkspaceApp";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute: `Thesis Formatting Tool for Word Documents | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Use ThesisAlign's thesis formatting tool to apply university margins, typography, headings, and page numbering to your Word (.docx) document on your device.",
  alternates: { canonical: "/thesis-formatter/" },
};

export default function ThesisFormatterPage() {
  return (
    <>
      <WorkspaceApp initialMode="formatter" />

      <section className="border-t border-[#e2e8f0] bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <div className="max-w-3xl">
            <h2 className="font-heading text-2xl font-bold text-[#0f172a]">
              What this thesis formatting tool updates
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              ThesisAlign edits your Word (<code>.docx</code>) file&apos;s layout and
              styles directly in your browser without altering your written text,
              tables, equations, footnotes, images, or citations.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-base font-semibold text-[#0f172a]">
                Automated formatting capabilities
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#334155]">
                <li>• Page size (US Letter or A4) and orientation</li>
                <li>• Top, bottom, left, right, and gutter margins</li>
                <li>• Body font family, size, line spacing, and paragraph spacing</li>
                <li>• Heading 1–3 hierarchy, alignment, and spacing</li>
                <li>• Reference hanging indentation (0.5&quot;) and caption styles</li>
                <li>• Footer page numbers with Roman-to-Arabic transitions</li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="font-heading text-base font-semibold text-[#0f172a]">
                Practical examples &amp; limitations
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                <strong className="text-[#0f172a]">Example:</strong> If your draft uses
                11 pt Calibri with 1.15 line spacing, selecting a university preset such
                as UT Austin or Texas A&amp;M updates body text to the required 12 pt
                font and double spacing while leaving footnotes and equations intact.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                <strong className="text-[#0f172a]">Limitations:</strong> Dynamic Word
                fields (Table of Contents, List of Figures, List of Tables) must be
                refreshed in Microsoft Word (<code>Ctrl+A</code> then <code>F9</code>),
                and final visual pagination should always be verified in Word before
                PDF export.
              </p>
            </div>
          </div>

          <div className="mt-10 max-w-3xl">
            <h3 className="font-heading text-lg font-semibold text-[#0f172a]">
              Common questions
            </h3>
            <dl className="mt-4 space-y-5 text-sm leading-relaxed text-[#334155]">
              <div>
                <dt className="font-semibold text-[#0f172a]">
                  Does ThesisAlign overwrite my original Word file?
                </dt>
                <dd className="mt-1">
                  No. It generates a separate formatted <code>.docx</code> download so
                  your original manuscript remains untouched.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0f172a]">
                  Can I use my own university&apos;s PDF guidelines or Word template?
                </dt>
                <dd className="mt-1">
                  Yes. Inside the workspace settings, you can select one of our{" "}
                  <Link
                    href="/university-thesis-formatting/"
                    className="font-semibold text-[#4338ca] hover:underline"
                  >
                    supported US university presets
                  </Link>
                  , extract rules from a text-based guideline PDF, inspect a{" "}
                  <code>.docx</code> template, or enter rules manually.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
