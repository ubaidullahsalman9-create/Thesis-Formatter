"use client";

import { useState } from "react";

type DemoView = "after" | "before";

const DEMO_UNIVERSITIES = [
  {
    id: "ut-austin",
    label: "UT Austin",
    pageLabel: "US Letter · 1.0\" margins",
    bodyFont: "\"Times New Roman\", Georgia, serif",
    bodyAlign: "left" as const,
    lineHeight: 2.0,
    headingAlign: "center" as const,
    headingWeight: 700,
    headingUpper: false,
    headingSize: "15px",
  },
  {
    id: "university-of-florida",
    label: "UF",
    pageLabel: "US Letter · 1.0\" margins",
    bodyFont: "\"Times New Roman\", serif",
    bodyAlign: "left" as const,
    lineHeight: 2.0,
    headingAlign: "center" as const,
    headingWeight: 400,
    headingUpper: true,
    headingSize: "13px",
  },
  {
    id: "texas-am",
    label: "Texas A&M",
    pageLabel: "US Letter · 1.0\"–2.0\" margins",
    bodyFont: "Arial, sans-serif",
    bodyAlign: "left" as const,
    lineHeight: 2.0,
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
    <div className="rounded-lg border border-[#e5e4df] bg-white shadow-sm">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e4df] bg-[#f3f2ee] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          {DEMO_UNIVERSITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedUni(item.id);
                setView("after");
              }}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedUni === item.id && !isBefore
                  ? "bg-[#1e3a5f] text-white"
                  : "text-[#4b5563] hover:bg-white/70"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded border border-[#e5e4df] bg-white p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setView("before")}
            className={`rounded px-2.5 py-1 transition-colors ${
              isBefore ? "bg-[#111827] text-white" : "text-[#4b5563] hover:text-[#111827]"
            }`}
          >
            Original draft
          </button>
          <button
            type="button"
            onClick={() => setView("after")}
            className={`rounded px-2.5 py-1 transition-colors ${
              !isBefore ? "bg-[#1e3a5f] text-white" : "text-[#4b5563] hover:text-[#111827]"
            }`}
          >
            Formatted
          </button>
        </div>
      </div>

      {/* Paper Sheet */}
      <div className="bg-[#f3f2ee]/60 p-4 sm:p-6">
        <div
          className="mx-auto rounded border border-[#e5e4df] bg-white px-7 py-6 shadow-xs transition-all"
          style={{
            fontFamily: isBefore ? "Calibri, Arial, sans-serif" : uni.bodyFont,
          }}
        >
          <div className="mb-4 flex items-center justify-between border-b border-[#f3f2ee] pb-2 font-sans text-[11px] text-[#6b7280]">
            <span>
              {isBefore
                ? "Unformatted draft · Mixed fonts & 1.08x spacing"
                : `${uni.label} preset · ${uni.pageLabel}`}
            </span>
            <span>Sample demonstration</span>
          </div>

          <h3
            style={{
              textAlign: isBefore ? "left" : uni.headingAlign,
              fontWeight: isBefore ? 600 : uni.headingWeight,
              fontSize: isBefore ? "16px" : uni.headingSize,
              textTransform: !isBefore && uni.headingUpper ? "uppercase" : "none",
              color: isBefore ? "#374151" : "#111827",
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
              color: "#1f2937",
            }}
          >
            Graduate manuscripts require consistent typography, exact page margins, and
            accurate section pagination. Rather than manually adjusting dozens of Word
            styles across chapters, ThesisAlign standardizes your layout while
            leaving your writing, tables, equations, and citations intact.
          </p>

          <div className="mt-4 border-t border-[#f3f2ee] pt-3">
            <p className="font-sans text-[11px] font-medium text-[#6b7280]">
              References
            </p>
            <p
              style={{
                fontSize: "12px",
                lineHeight: 1.35,
                paddingLeft: isBefore ? "0" : "1.5em",
                textIndent: isBefore ? "0" : "-1.5em",
                color: "#374151",
              }}
              className="mt-1"
            >
              American Psychological Association. (2020). Publication manual of the
              American Psychological Association (7th ed.).
            </p>
          </div>

          <div className="mt-4 text-center font-sans text-[11px] text-[#6b7280]">
            {isBefore ? "Page number missing" : "1"}
          </div>
        </div>
      </div>
    </div>
  );
}
