import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { BrandMark } from "@/components/BrandMark";

export function SiteFooter() {
  return (
    <footer className="bg-[#172554] text-[#cbd5e1]">
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark size={30} variant="light" />
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                {SITE_CONFIG.brandName}
              </span>
            </Link>
            <p className="mt-3.5 max-w-xs text-sm leading-relaxed text-[#cbd5e1]">
              Academic formatting software for graduate theses, dissertations, and
              research papers in Microsoft Word. {SITE_CONFIG.tagline}
            </p>
          </div>

          {/* Column 2: Formatting Tools */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              Formatting Tools
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/thesis-formatter/" className="hover:text-white transition-colors">
                  Thesis Formatter
                </Link>
              </li>
              <li>
                <Link href="/dissertation-formatter/" className="hover:text-white transition-colors">
                  Dissertation Formatter
                </Link>
              </li>
              <li>
                <Link href="/research-paper-formatter/" className="hover:text-white transition-colors">
                  Research Paper Formatter
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting-checker/" className="hover:text-white transition-colors">
                  Formatting Checker
                </Link>
              </li>
              <li>
                <Link href="/academic-document-formatter/" className="hover:text-white transition-colors">
                  Academic Document Formatter
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Universities */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              Universities
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/university-thesis-formatting/" className="hover:text-white transition-colors">
                  University Directory
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/ut-austin/" className="hover:text-white transition-colors">
                  UT Austin
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/texas-am/" className="hover:text-white transition-colors">
                  Texas A&amp;M
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/university-of-florida/" className="hover:text-white transition-colors">
                  University of Florida
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/university-of-michigan/" className="hover:text-white transition-colors">
                  University of Michigan
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/penn-state/" className="hover:text-white transition-colors">
                  Penn State
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/uw-madison/" className="hover:text-white transition-colors">
                  UW–Madison
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/uiuc/" className="hover:text-white transition-colors">
                  UIUC
                </Link>
              </li>
              <li>
                <Link href="/thesis-formatting/university-of-minnesota/" className="hover:text-white transition-colors">
                  University of Minnesota
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              Resources
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/resources/thesis-formatting-guide/" className="hover:text-white transition-colors">
                  Thesis Formatting Guide
                </Link>
              </li>
              <li>
                <Link href="/resources/thesis-page-numbering/" className="hover:text-white transition-colors">
                  Thesis Page Numbering
                </Link>
              </li>
              <li>
                <Link href="/resources/thesis-table-of-contents/" className="hover:text-white transition-colors">
                  Thesis Table of Contents
                </Link>
              </li>
              <li>
                <Link href="/resources/thesis-formatting-checklist/" className="hover:text-white transition-colors">
                  Thesis Formatting Checklist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Company & Support */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              Company &amp; Support
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about/" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy/" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-use/" className="hover:text-white transition-colors">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#94a3b8] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandName}. Independent academic
            formatting software.
          </p>
          <p>Not affiliated with or endorsed by any university.</p>
        </div>
      </div>
    </footer>
  );
}
