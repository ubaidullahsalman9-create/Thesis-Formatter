"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e4df] bg-[#faf9f6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-[#111827]">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="6" fill="#1E3A5F" />
            <rect x="7" y="7" width="18" height="18" rx="2" stroke="#FAF9F6" strokeWidth="1.6" />
            <path d="M11 12H21M11 16H21M11 20H17" stroke="#FAF9F6" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M21 19V21" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="font-editorial text-lg font-semibold tracking-tight text-[#1e3a5f]">
            {SITE_CONFIG.brandName}
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#4b5563] md:flex"
        >
          <Link href="/thesis-formatter/" className="hover:text-[#111827] transition-colors">
            Formatter
          </Link>
          <Link
            href="/thesis-formatting-checker/"
            className="hover:text-[#111827] transition-colors"
          >
            Formatting Checker
          </Link>
          <Link
            href="/university-thesis-formatting/"
            className="hover:text-[#111827] transition-colors"
          >
            Universities
          </Link>
          <Link href="/resources/" className="hover:text-[#111827] transition-colors">
            Resources
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/thesis-formatter/"
            className="hidden rounded-md bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#152b47] transition-colors sm:inline-flex"
          >
            Format my thesis
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-md border border-[#e5e4df] bg-white p-2 text-[#111827] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#e5e4df] bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-3 text-sm font-medium text-[#111827]">
            <Link
              href="/thesis-formatter/"
              onClick={() => setMobileOpen(false)}
              className="py-1"
            >
              Formatter
            </Link>
            <Link
              href="/thesis-formatting-checker/"
              onClick={() => setMobileOpen(false)}
              className="py-1"
            >
              Formatting Checker
            </Link>
            <Link
              href="/university-thesis-formatting/"
              onClick={() => setMobileOpen(false)}
              className="py-1"
            >
              Universities
            </Link>
            <Link
              href="/resources/"
              onClick={() => setMobileOpen(false)}
              className="py-1"
            >
              Resources
            </Link>
            <Link
              href="/thesis-formatter/"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center rounded-md bg-[#1e3a5f] px-4 py-2.5 text-sm font-medium text-white"
            >
              Format my thesis
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
