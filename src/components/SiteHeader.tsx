"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileText,
  Layers,
  Menu,
  ScrollText,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { BrandMark } from "@/components/BrandMark";

const TOOL_LINKS = [
  {
    href: "/thesis-formatter/",
    label: "Thesis Formatter",
    description: "Margins, fonts, headings, and page numbering",
    icon: FileText,
  },
  {
    href: "/dissertation-formatter/",
    label: "Dissertation Formatter",
    description: "Multi-chapter and section-break formatting",
    icon: BookOpen,
  },
  {
    href: "/research-paper-formatter/",
    label: "Research Paper Formatter",
    description: "Typography, spacing, and reference indents",
    icon: ScrollText,
  },
  {
    href: "/thesis-formatting-checker/",
    label: "Formatting Checker",
    description: "Inspect layout issues before submission",
    icon: CheckCircle2,
  },
  {
    href: "/academic-document-formatter/",
    label: "Academic Document Formatter",
    description: "Overview of automated and manual checks",
    icon: Layers,
  },
];

const DIRECT_TOOL_LINKS = TOOL_LINKS.slice(0, 4);

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  const isToolsActive = TOOL_LINKS.some((item) => isActive(item.href));
  const isUniversitiesActive =
    isActive("/university-thesis-formatting/") ||
    pathname.startsWith("/thesis-formatting/");
  const isResourcesActive = isActive("/resources/");

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13.5px] font-medium transition-colors ${
      active
        ? "bg-[#eef2ff] font-semibold text-[#4338ca]"
        : "text-[#334155] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e8f0] bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-1 transition-opacity hover:opacity-90"
        >
          <BrandMark size={32} variant="navy" />
          <span className="font-heading text-[18px] font-bold tracking-tight text-[#172554]">
            {SITE_CONFIG.brandName}
          </span>
        </Link>

        {/* Full desktop navigation (xl and up) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {DIRECT_TOOL_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={navLinkClass(isActive(item.href))}
            >
              {item.label}
            </Link>
          ))}

          <span
            aria-hidden="true"
            className="mx-2 h-4 w-px bg-[#e2e8f0]"
          />

          <Link
            href="/university-thesis-formatting/"
            className={navLinkClass(isUniversitiesActive)}
          >
            Universities
          </Link>
          <Link
            href="/resources/"
            className={navLinkClass(isResourcesActive)}
          >
            Resources
          </Link>
        </nav>

        {/* Compact desktop/tablet navigation with rich Tools dropdown (md to xl) */}
        <nav
          aria-label="Primary navigation compact"
          className="hidden items-center gap-1.5 md:flex xl:hidden"
        >
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                isToolsActive || toolsOpen
                  ? "bg-[#eef2ff] font-semibold text-[#4338ca]"
                  : "text-[#334155] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              }`}
            >
              Formatting Tools
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  toolsOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {toolsOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2.5 w-80 rounded-xl border border-[#e2e8f0] bg-white p-2 shadow-xl ring-1 ring-[#0f172a]/5"
              >
                {TOOL_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setToolsOpen(false)}
                      className={`flex items-start gap-3 rounded-lg p-2.5 transition-colors ${
                        active
                          ? "bg-[#eef2ff]"
                          : "hover:bg-[#f8fafc]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                          active
                            ? "border-[#4338ca]/20 bg-white text-[#4338ca]"
                            : "border-[#e2e8f0] bg-[#f8fafc] text-[#334155]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-[13.5px] font-semibold ${
                            active ? "text-[#4338ca]" : "text-[#0f172a]"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#64748b]">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/university-thesis-formatting/"
            className={navLinkClass(isUniversitiesActive)}
          >
            Universities
          </Link>
          <Link
            href="/resources/"
            className={navLinkClass(isResourcesActive)}
          >
            Resources
          </Link>
        </nav>

        {/* Primary Action & Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href="/thesis-formatter/"
            className="hidden items-center gap-1.5 rounded-lg bg-[#4338ca] px-4 py-2 text-[13.5px] font-semibold text-white shadow-xs transition-all hover:bg-[#3730a3] active:bg-[#312e81] sm:inline-flex"
          >
            Format my thesis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#0f172a] transition-colors hover:bg-[#f8fafc] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e2e8f0] bg-white px-4 py-4 shadow-lg md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1 text-sm font-medium"
          >
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Formatting Tools
            </p>
            {TOOL_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 ${
                    active
                      ? "bg-[#eef2ff] font-semibold text-[#4338ca]"
                      : "text-[#334155] hover:bg-[#f8fafc]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="my-2 border-t border-[#e2e8f0]" />

            <Link
              href="/university-thesis-formatting/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isUniversitiesActive
                  ? "bg-[#eef2ff] font-semibold text-[#4338ca]"
                  : "text-[#334155] hover:bg-[#f8fafc]"
              }`}
            >
              Universities
            </Link>
            <Link
              href="/resources/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isResourcesActive
                  ? "bg-[#eef2ff] font-semibold text-[#4338ca]"
                  : "text-[#334155] hover:bg-[#f8fafc]"
              }`}
            >
              Resources
            </Link>

            <div className="pt-3">
              <Link
                href="/thesis-formatter/"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4338ca] px-4 py-3 text-sm font-semibold text-white hover:bg-[#3730a3]"
              >
                Format my thesis
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
