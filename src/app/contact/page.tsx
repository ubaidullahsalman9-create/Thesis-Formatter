import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Contact ${SITE_CONFIG.brandName}`,
  description:
    "How to reach ThesisAlign for formatting questions, bug reports, university guideline corrections, or preset requests.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        Contact {SITE_CONFIG.brandName}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
        We welcome bug reports, formatting questions, requests for new university
        presets, and corrections to published university guidelines.
      </p>

      <div className="mt-8 space-y-5 rounded-lg border border-[#e5e4df] bg-white p-6 text-sm text-[#4b5563]">
        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            Support &amp; guideline inquiries
          </h2>
          {SITE_CONFIG.contactEmailConfigured ? (
            <p className="mt-2">
              Email us at{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#1e3a5f] hover:underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          ) : (
            <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <strong>Launch configuration pending:</strong> The public support mailbox (
              <code>{SITE_CONFIG.contactEmail}</code>) must be configured by the site
              owner before enabling direct email links.
            </div>
          )}
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">
            Do not send confidential manuscripts
          </h2>
          <p className="mt-1.5">
            Please do not attach confidential or unpublished thesis documents when
            reaching out. Instead, describe the formatting issue, your university and
            degree program, and—if possible—link to your graduate school&apos;s public
            formatting manual.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#111827]">Helpful links</h2>
          <ul className="mt-2 space-y-1.5 text-xs font-medium text-[#1e3a5f]">
            <li>
              <Link href="/university-thesis-formatting/" className="hover:underline">
                Browse supported universities →
              </Link>
            </li>
            <li>
              <Link href="/resources/" className="hover:underline">
                Read Word formatting guides →
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
