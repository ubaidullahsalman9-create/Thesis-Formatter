"use client";

import { useState } from "react";

type DemoView = "after" | "before";

const DEMO_UNIVERSITIES = [
  {
    id: "ut-austin",
    label: "UT Austin",
    pageLabel: "US Letter · 1.0\" margins · 2.0x spacing",
    bodyFont: "\"Times New Roman\", Georgia, serif",
    bodyAlign: "left" as const,
    headingAlign: "center" as const,
    headingWeight: 700,
    headingUpper: false,
    headingSize: "15px",
  },
  {
    id: "university-of-florida",
    label: "UF",
    pageLabel: "US Letter · 1.0\" margins · ALL CAPS H1",
    bodyFont: "\"Times New Roman\", serif",
    bodyAlign: "left" as const,
    headingAlign: "center" as const,
    headingWeight: 400,
    headingUpper: true,
    headingSize: "13px",
  },
  {
    id: "texas-am",
    label: "Texas A&M",
    pageLabel: "US Letter · 1.0\"–2.0\" margins · Arial 12 pt",
    bodyFont: "Arial, sans-serif",
    bodyAlign: "left" as const,
    headingAlign: "center" as const,
    headingWeight: 700,
    headingUpper: false,
    headingSize: "15px",
  },
];

export function HomeInteractiveDemo() {
  const [view, setView] = useState<DemoView>("after");
  const [selectedUni, setSelectedUni] = useState(DEMO_UNIVERSITIES[0].id);

  const uni =
    DEMO_UNIVERSITIES.find((u) => u.id === selectedUni) || DEMO_UNIVERSITIES[0];

  const isBefore = view === "before";

  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-sm">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5">
        <div className="flex items-center gap-1" role="group" aria-label="Sample university preset">
          {DEMO_UNIVERSITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedUni(item.id);
                setView("after");
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedUni === item.id && !isBefore
                  ? "bg-[#172554] text-white"
                  : "text-[#334155] hover:bg-[#eef2ff] hover:text-[#172554]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div
          className="inline-flex rounded-lg border border-[#e2e8f0] bg-white p-0.5 text-xs font-medium"
          role="group"
          aria-label="Document state"
        >
          <button
            type="button"
            onClick={() => setView("before")}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              isBefore ? "bg-[#0f172a] text-white" : "text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            Original draft
          </button>
          <button
            type="button"
            onClick={() => setView("after")}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              !isBefore ? "bg-[#4338ca] text-white" : "text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            Formatted
          </button>
        </div>
      </div>

      {/* Paper Surface */}
      <div className="bg-[#f1f5f9] p-4 sm:p-6">
        <div
          className="mx-auto rounded-md border border-[#cbd5e1] bg-white px-7 py-6 shadow-xs transition-all"
          style={{
            fontFamily: isBefore ? "Calibri, Arial, sans-serif" : uni.bodyFont,
          }}
        >
          {/* Page metadata header bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-2 font-sans text-[11px]">
            <span className={isBefore ? "font-medium text-[#b45309]" : "font-medium text-[#15803d]"}>
              {isBefore
                ? "Unformatted draft · 0.75\" margins · 1.08x spacing"
                : `${uni.label} preset · ${uni.pageLabel}`}
            </span>
            <span className="text-[#64748b]">Sample demonstration</span>
          </div>

          <div
            className={`transition-all ${
              isBefore ? "border-l-2 border-[#b45309]/40 pl-2" : "border-l-2 border-[#4338ca]/30 pl-3"
            }`}
          >
            <h3
              style={{
                textAlign: isBefore ? "left" : uni.headingAlign,
                fontWeight: isBefore ? 600 : uni.headingWeight,
                fontSize: isBefore ? "16px" : uni.headingSize,
                textTransform: !isBefore && uni.headingUpper ? "uppercase" : "none",
                color: isBefore ? "#334155" : "#0f172a",
                fontFamily: isBefore ? "Calibri, Arial, sans-serif" : uni.bodyFont,
              }}
              className="mb-3"
            >
              Chapter 1: Introduction
            </h3>

            <p
              style={{
                fontSize: isBefore ? "12px" : "13px",
                lineHeight: isBefore ? 1.25 : 1.75,
                textAlign: isBefore ? "justify" : uni.bodyAlign,
                textIndent: isBefore ? "0" : "1.5em",
                color: "#1e293b",
              }}
            >
              Graduate manuscripts require consistent typography, exact page margins, and
              accurate section pagination. Rather than manually adjusting dozens of Word
              styles across chapters, ThesisAlign standardizes your layout while
              leaving your writing, tables, equations, and citations intact.
            </p>
          </div>

          <div className="mt-4 border-t border-[#e2e8f0] pt-3">
            <p className="font-sans text-[11px] font-medium text-[#64748b]">
              References
            </p>
            <p
              style={{
                fontSize: "12px",
                lineHeight: 1.4,
                paddingLeft: isBefore ? "0" : "1.5em",
                textIndent: isBefore ? "0" : "-1.5em",
                color: "#334155",
              }}
              className="mt-1"
            >
              American Psychological Association. (2020). Publication manual of the
              American Psychological Association (7th ed.).
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#f1f5f9] pt-2.5 font-sans text-[11px]">
            <span className="text-[#64748b]">
              {isBefore ? "Hanging indent: missing" : "Hanging indent: 0.50\""}
            </span>
            <span className={isBefore ? "font-medium text-[#b45309]" : "font-medium text-[#172554]"}>
              {isBefore ? "Footer page number missing" : "Page 1"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
