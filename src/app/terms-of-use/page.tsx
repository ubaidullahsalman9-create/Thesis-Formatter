import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Terms of Use | ${SITE_CONFIG.brandName}`,
  description:
    "Terms of Use for ThesisAlign: service scope, user responsibilities, document ownership, and Microsoft Word verification requirements.",
  alternates: { canonical: "/terms-of-use/" },
};

export default function TermsOfUsePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        Terms of Use
      </h1>
      <p className="mt-2 text-xs text-[#6b7280]">
        Last updated: {SITE_CONFIG.termsUpdatedAt}
      </p>

      <div className="mt-8 space-y-6 rounded-lg border border-[#e5e4df] bg-white p-6 text-sm leading-relaxed text-[#4b5563]">
        <section>
          <h2 className="text-base font-semibold text-[#111827]">1. Service scope</h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} provides browser-based formatting checks and
            automated Word (<code>.docx</code>) layout adjustments. It is provided
            &ldquo;as is&rdquo; during public beta without warranties of any kind.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            2. Document ownership &amp; user responsibility
          </h2>
          <p className="mt-1.5">
            You retain full ownership and responsibility for all documents you process.
            Always keep a backup copy of your original manuscript and verify the
            formatted output carefully before submitting it to your university.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            3. Final verification in Microsoft Word &amp; no acceptance guarantee
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} is not affiliated with any university and cannot
            guarantee acceptance by your graduate school or department. Dynamic Word
            fields (such as Tables of Contents, Lists of Figures, and Lists of Tables),
            visual pagination, and PDF accessibility properties must be verified in
            Microsoft Word prior to submission.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            4. Limitation of liability
          </h2>
          <p className="mt-1.5">
            To the maximum extent permitted by applicable law, {SITE_CONFIG.brandName}{" "}
            and its operator shall not be liable for any indirect, incidental, or
            consequential damages arising from your use of the service.{" "}
            <span className="text-xs text-[#6b7280]">
              (Note: Owner legal entity name and governing jurisdiction should be
              confirmed before commercial launch.)
            </span>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">5. Contact</h2>
          <p className="mt-1.5">
            Questions about these terms can be directed via our{" "}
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
