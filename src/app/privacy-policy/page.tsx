import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How ThesisAlign processes your Word documents locally in your browser, handles temporary memory, and treats website access logs and external links.",
  alternates: { canonical: "/privacy-policy/" },
};

const SECTIONS = [
  { id: "scope", title: "1. Introduction & Scope" },
  { id: "processing", title: "2. Document Processing" },
  { id: "preservation", title: "3. Original File Preservation" },
  { id: "memory", title: "4. Temporary Browser Memory" },
  { id: "storage", title: "5. Browser Storage & Cookies" },
  { id: "logs", title: "6. Hosting & Access Logs" },
  { id: "analytics", title: "7. Analytics" },
  { id: "third-party", title: "8. Third-Party Services" },
  { id: "external-links", title: "9. External University Links" },
  { id: "support-info", title: "10. Support Communications" },
  { id: "retention", title: "11. Data Retention" },
  { id: "security", title: "12. Security Practices" },
  { id: "rights", title: "13. User Privacy Rights" },
  { id: "international", title: "14. International Visitors" },
  { id: "updates", title: "15. Policy Updates" },
  { id: "contact", title: "16. Contact & Operator" },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-[#64748b]">
          Last updated: {SITE_CONFIG.privacyPolicyUpdatedAt}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Contents Sidebar */}
        <aside className="lg:col-span-4">
          <nav
            aria-label="Privacy Policy sections"
            className="rounded-xl border border-[#e2e8f0] bg-white p-5 lg:sticky lg:top-20"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
              Contents
            </p>
            <ul className="mt-3 space-y-1.5 text-xs font-medium text-[#334155]">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block rounded py-1 hover:text-[#4338ca]"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main Policy Text */}
        <div className="space-y-6 rounded-xl border border-[#e2e8f0] bg-white p-6 text-sm leading-relaxed text-[#334155] sm:p-8 lg:col-span-8">
          <section id="scope">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              1. Introduction and policy scope
            </h2>
            <p className="mt-1.5">
              This Privacy Policy explains how {SITE_CONFIG.brandName} (
              <code>{SITE_CONFIG.baseUrl}</code>) handles information when you visit
              the website or use our browser-based thesis formatting tools. It
              distinguishes between the documents you format on your device and ordinary
              website traffic information processed by static web hosting.
            </p>
          </section>

          <section id="processing">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              2. Document processing
            </h2>
            <p className="mt-1.5">
              When you select a Microsoft Word (<code>.docx</code>) manuscript, Word
              template, or university guideline PDF in {SITE_CONFIG.brandName}, the file
              is read, analyzed, and formatted locally inside your web browser. Your
              document contents are not uploaded to {SITE_CONFIG.brandName} application
              servers or sent to external AI APIs.
            </p>
          </section>

          <section id="preservation">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              3. Original file preservation
            </h2>
            <p className="mt-1.5">
              {SITE_CONFIG.brandName} creates a separate formatted <code>.docx</code>{" "}
              download in your browser. Your original file on disk is never modified or
              overwritten.
            </p>
          </section>

          <section id="memory">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              4. Temporary browser memory
            </h2>
            <p className="mt-1.5">
              Uploaded documents are held only in temporary browser memory during your
              active session. Clicking <strong>Start over</strong> or closing the
              browser tab clears the document from memory.
            </p>
          </section>

          <section id="storage">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              5. Browser storage and cookies
            </h2>
            <p className="mt-1.5">
              {SITE_CONFIG.brandName} does not store uploaded thesis text, filenames, or
              personal metadata in cookies, <code>localStorage</code>, or{" "}
              <code>IndexedDB</code>. Essential browser memory is used solely while the
              page is open to process your document.
            </p>
          </section>

          <section id="logs">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              6. Hosting and server access logs
            </h2>
            <p className="mt-1.5">
              {SITE_CONFIG.brandName} is served as a static website (hosted on
              Cloudflare Pages). Like standard web hosting providers, the hosting
              infrastructure may automatically record technical HTTP request data—such
              as IP address, browser user agent, requested URL, referring page, and
              timestamp—for security, DDoS mitigation, and reliability.
            </p>
          </section>

          <section id="analytics">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              7. Analytics
            </h2>
            <p className="mt-1.5">
              Optional usage analytics in {SITE_CONFIG.brandName} are currently
              disabled by default. If privacy-friendly analytics are enabled in the
              future, they will be configured to record only aggregate interaction events
              and will never collect filenames, thesis titles, student names, or
              document contents.
            </p>
          </section>

          <section id="third-party">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              8. Third-party services
            </h2>
            <p className="mt-1.5">
              Document-processing dependencies and fonts are bundled locally with the
              static site so your browser does not need to transmit document data to
              external processing services.
            </p>
          </section>

          <section id="external-links">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              9. External university links
            </h2>
            <p className="mt-1.5">
              Our university directory and resource guides link to official university
              graduate school websites, official Word templates, and Microsoft Support
              documentation. Those external websites operate under their own privacy
              policies.
            </p>
          </section>

          <section id="support-info">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              10. Information voluntarily provided through support
            </h2>
            <p className="mt-1.5">
              If you contact us via an enabled support channel, any details you
              voluntarily send (such as your email address and issue description) will be
              used only to respond to your inquiry. Please do not send confidential
              manuscripts.
            </p>
          </section>

          <section id="retention">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              11. Data retention
            </h2>
            <p className="mt-1.5">
              Because {SITE_CONFIG.brandName} does not maintain a backend database or
              user accounts, we do not retain copies of your documents. Hosting access
              logs are retained according to our static hosting provider&apos;s
              standard retention schedule.
            </p>
          </section>

          <section id="security">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              12. Security practices and limitations
            </h2>
            <p className="mt-1.5">
              The application validates uploaded file structures, rejects macro-enabled
              documents, and sanitizes HTML previews. No website or browser environment
              can guarantee absolute security against compromises on a user&apos;s own
              device or network.
            </p>
          </section>

          <section id="rights">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              13. Applicable user privacy rights
            </h2>
            <p className="mt-1.5">
              Depending on your jurisdiction, you may have rights to access, correct, or
              delete personal information held by a service provider. Because we do not
              store uploaded documents or maintain user accounts, you can clear all
              session data immediately by closing the tab or clicking{" "}
              <strong>Start over</strong>.
            </p>
          </section>

          <section id="international">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              14. International visitors
            </h2>
            <p className="mt-1.5">
              {SITE_CONFIG.brandName} is accessible globally over HTTPS via a content
              delivery network. Document processing occurs locally on your own device
              regardless of your country.
            </p>
          </section>

          <section id="updates">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              15. Policy updates
            </h2>
            <p className="mt-1.5">
              We may update this Privacy Policy as features or configurations change.
              The revision date at the top of this page reflects the latest update.
            </p>
          </section>

          <section id="contact">
            <h2 className="font-heading text-base font-bold text-[#0f172a]">
              16. Contact and operator information
            </h2>
            <p className="mt-1.5">
              For privacy inquiries, see our{" "}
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
    </div>
  );
}
