import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e5e4df] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-editorial text-lg font-semibold text-[#1e3a5f]">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4b5563]">
              Academic formatting software for graduate theses, dissertations, and
              research papers in Microsoft Word. {SITE_CONFIG.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
              Formatting Tools
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4b5563]">
              <li>
                <Link href="/thesis-formatter/" className="hover:text-[#111827]">
                  Thesis Formatter
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting-checker/" className="hover:text-[#111827]">
                  Formatting Checker
                </Link>
              </li>
              <li>
                <Link href="/dissertation-formatter/" className="hover:text-[#111827]">
                  Dissertation Formatter
                </Link>
              </li>
              <li>
                <Link href="/research-paper-formatter/" className="hover:text-[#111827]">
                  Research Paper Formatter
                </Link>
              </li>
              <li>
                <Link href="/academic-document-formatter/" className="hover:text-[#111827]">
                  Academic Document Formatter
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
              Guides &amp; Company
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4b5563]">
              <li>
                <Link href="/university-thesis-formatting/" className="hover:text-[#111827]">
                  University Directory
                </Link>
              </li>
              <li>
                <Link href="/resources/" className="hover:text-[#111827]">
                  Formatting Resources
                </Link>
              </li>
              <li>
                <Link href="/about/" className="hover:text-[#111827]">
                  About {SITE_CONFIG.brandName}
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="hover:text-[#111827]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy/" className="hover:text-[#111827]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-use/" className="hover:text-[#111827]">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#e5e4df] pt-6 text-xs text-[#6b7280] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.brandName}. Independent academic formatting software.</p>
          <p>Not affiliated with or endorsed by any university.</p>
        </div>
      </div>
    </footer>
  );
}
