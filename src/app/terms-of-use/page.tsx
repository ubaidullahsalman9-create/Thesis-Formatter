import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of Use for ThesisAlign: service scope, academic integrity, document ownership, Microsoft Word verification requirements, and liability limitations.",
  alternates: { canonical: "/terms-of-use/" },
};

export default function TermsOfUsePage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
        Terms of Use
      </h1>
      <p className="mt-2 text-xs text-[#64748b]">
        Last updated: {SITE_CONFIG.termsUpdatedAt}
      </p>

      <div className="mt-8 space-y-6 rounded-xl border border-[#e2e8f0] bg-white p-6 text-sm leading-relaxed text-[#334155] sm:p-8">
        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            1. Service description
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} provides browser-based formatting analysis and
            automated layout adjustments for Microsoft Word (<code>.docx</code>)
            documents.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            2. Eligibility and acceptable use
          </h2>
          <p className="mt-1.5">
            You may use {SITE_CONFIG.brandName} for lawful academic, research, and
            personal document preparation. You agree not to misuse the site, attempt
            to disrupt hosting infrastructure, or misrepresent {SITE_CONFIG.brandName}{" "}
            as an official university service.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            3. Academic integrity
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} is a layout and typography tool only. It does not
            generate, rewrite, paraphrase, or evaluate academic arguments. You remain
            solely responsible for the originality, accuracy, and citations of your
            work.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            4. User document ownership
          </h2>
          <p className="mt-1.5">
            You retain 100% ownership and intellectual property rights to every
            document you open or format in {SITE_CONFIG.brandName}.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            5. User responsibility for document backups
          </h2>
          <p className="mt-1.5">
            Although {SITE_CONFIG.brandName} generates a separate formatted file without
            modifying your original file, you are responsible for maintaining backup
            copies of your manuscript before making or submitting any changes.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            6. Automated formatting limitations
          </h2>
          <p className="mt-1.5">
            Automated checks cover supported page, margin, typography, heading,
            caption, reference, and page-numbering rules. Complex custom layouts,
            visual spacing, and non-standard document structures may require manual
            adjustment.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            7. Official university guideline precedence
          </h2>
          <p className="mt-1.5">
            Your university&apos;s and department&apos;s latest official formatting
            manual always takes precedence over presets or guides published on{" "}
            {SITE_CONFIG.brandName}.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            8. Microsoft Word verification requirements
          </h2>
          <p className="mt-1.5">
            You must open your formatted file in Microsoft Word before submission to
            refresh dynamic fields (such as Tables of Contents, Lists of Figures, and
            Lists of Tables), inspect pagination, and verify PDF export settings.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            9. No guarantee of university acceptance
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} is independent software and is not affiliated with
            any university. Passing automated checks does not guarantee acceptance by a
            graduate school, thesis office, or committee.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            10. Intellectual property
          </h2>
          <p className="mt-1.5">
            The {SITE_CONFIG.brandName} brand, interface design, and software code are
            the property of the {SITE_CONFIG.brandName} operator. University names are
            used solely to identify publicly available formatting guidelines.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            11. Third-party resources
          </h2>
          <p className="mt-1.5">
            Links to official university manuals and external documentation are provided
            for convenience. We are not responsible for the availability or content of
            external sites.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            12. Service availability and changes
          </h2>
          <p className="mt-1.5">
            We may update, modify, or discontinue parts of the website or presets at
            any time without prior notice.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            13. Beta service limitations
          </h2>
          <p className="mt-1.5">
            {SITE_CONFIG.brandName} is currently provided free of charge during public
            beta on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without
            warranties of any kind, express or implied.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            14. Limitation of liability
          </h2>
          <p className="mt-1.5">
            To the maximum extent permitted by applicable law, {SITE_CONFIG.brandName}{" "}
            and its operator shall not be liable for any indirect, incidental, special,
            or consequential damages arising from your use of or inability to use the
            service.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            15. Future revisions to terms
          </h2>
          <p className="mt-1.5">
            We may revise these Terms of Use periodically. Continued use of the website
            after updates are posted constitutes acceptance of the revised terms.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-base font-bold text-[#0f172a]">
            16. Contact information
          </h2>
          <p className="mt-1.5">
            Questions regarding these terms may be directed via our{" "}
            <Link
              href="/contact/"
              className="font-semibold text-[#4338ca] hover:underline"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
