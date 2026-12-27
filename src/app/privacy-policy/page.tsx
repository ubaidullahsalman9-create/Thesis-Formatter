import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.brandName}`,
  description:
    "How ThesisAlign handles your Word documents, temporary browser memory, external links, and static hosting logs.",
  alternates: { canonical: "/privacy-policy/" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[#6b7280]">
        Last updated: {SITE_CONFIG.privacyPolicyUpdatedAt}
      </p>

      <div className="mt-8 space-y-6 rounded-lg border border-[#e5e4df] bg-white p-6 text-sm leading-relaxed text-[#4b5563]">
        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            1. Document processing stays in your browser
          </h2>
          <p className="mt-1.5">
            When you select a Word (<code>.docx</code>) thesis, Word template, or
            guideline PDF in {SITE_CONFIG.brandName}, the file is read and processed
            entirely inside your web browser&apos;s temporary memory. Your document
            contents are never uploaded to {SITE_CONFIG.brandName} servers or sent to
            external AI services.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            2. No persistent storage of your thesis
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} does not store uploaded documents or their text in
            browser <code>localStorage</code>, cookies, or any database. Clicking{" "}
            <strong>Start over</strong> or closing the browser tab clears the document
            from memory. Every formatted download is created as a new file so your
            original file is never overwritten.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            3. Hosting logs &amp; analytics
          </h2>
          <p className="mt-1.5">
            Like any static website, our hosting provider (such as Cloudflare Pages) may
            collect standard HTTP request logs (IP address, user agent, requested page
            URL, and timestamp) for security and reliability. Optional usage analytics in{" "}
            {SITE_CONFIG.brandName} are disabled by default and, if enabled in the
            future, will only record aggregate interaction events (never filenames,
            thesis titles, or document contents).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            4. External links
          </h2>
          <p className="mt-1.5">
            Pages in our university directory link to official university graduate school
            websites and template pages. Those external sites are governed by their own
            privacy policies.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">5. Contact</h2>
          <p className="mt-1.5">
            For privacy questions, see our{" "}
            <Link href="/contact/" className="font-medium text-[#1e3a5f] hover:underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
