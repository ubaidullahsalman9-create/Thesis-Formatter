import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Support information for ThesisAlign: reporting formatting issues, requesting university presets, correcting guideline rules, and sharing bug reports.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
        Contact &amp; Support
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#334155]">
        We welcome feedback on formatting behavior, bug reports, corrections to
        published university guidelines, and requests for additional university
        presets.
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            How to reach us
          </h2>
          {SITE_CONFIG.contactEmailConfigured ? (
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              For general questions, technical support, university preset requests, or
              guideline corrections, email{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-[#4338ca] hover:underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          ) : (
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              Direct email support is not yet active on this site. While the support
              mailbox is being finalized, you can review our{" "}
              <Link
                href="/resources/"
                className="font-semibold text-[#4338ca] hover:underline"
              >
                formatting guides
              </Link>{" "}
              and{" "}
              <Link
                href="/university-thesis-formatting/"
                className="font-semibold text-[#4338ca] hover:underline"
              >
                university directory
              </Link>{" "}
              for step-by-step Word instructions and official graduate school links.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Topics we can help with
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#334155]">
            <li>• General questions about how {SITE_CONFIG.brandName} works</li>
            <li>• Document formatting issues or unexpected layout results</li>
            <li>• Technical support and browser compatibility bug reports</li>
            <li>• Corrections to existing university formatting rules</li>
            <li>• New university preset requests and feature suggestions</li>
          </ul>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            What to include when reporting an issue
          </h2>
          <p className="mt-2 text-sm text-[#334155]">
            To help diagnose formatting or technical issues quickly, please include:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-[#334155]">
            <li>• Your university name and degree program (e.g., PhD, Master&apos;s)</li>
            <li>• A link to your graduate school&apos;s official formatting manual, if applicable</li>
            <li>• The specific formatting problem (margins, font, headings, page numbering, etc.)</li>
            <li>• Your web browser name and operating system</li>
            <li>• A brief, non-sensitive description of any error message shown</li>
          </ul>
        </section>

        <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-6">
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            Do not send confidential manuscripts
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#334155]">
            Please do not attach confidential, unpublished, or embargoed thesis
            documents when requesting support. Describe the formatting symptom or test
            with a minimal non-sensitive sample instead.
          </p>
        </section>
      </div>
    </div>
  );
}
