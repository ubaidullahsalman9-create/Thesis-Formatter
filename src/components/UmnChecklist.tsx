"use client";

import { useState } from "react";
import { CheckSquare, Square } from "lucide-react";

const UMN_CHECKLIST_ITEMS = [
  { id: "margins", label: "All margins are at least 1.0\" on all sides (1.5\" left margin optional for printed copies)" },
  { id: "fonts", label: "Body text uses a standard legible font >=10 pt (>=9 pt for footnotes and section headings)" },
  { id: "spacing", label: "Main body text is 1.5x or double-spaced (2.0x); quotes, notes, bibliography, and appendices may be single-spaced" },
  { id: "title-page", label: "Title page lists title, official/preferred name, degree, advisor(s), and degree completion/conferral year; no page number" },
  { id: "copyright", label: "Optional Copyright page (if included) is separate from the Title Page, unnumbered, and excluded from page count" },
  { id: "roman", label: "Remaining introductory pages (Acknowledgments, Abstract, TOC, Lists) use lowercase Roman numerals starting at i" },
  { id: "arabic", label: "Main text restarts at Arabic numeral 1 and continues sequentially through bibliography and appendices" },
  { id: "placement", label: "Portrait page numbers appear upper/lower center or right (never left); landscape pages have no top-margin numbers" },
  { id: "lists", label: "List of Tables and List of Figures included if applicable and represented in the Table of Contents" },
  { id: "accessibility", label: "Alt text added to figures, charts remain clear in grayscale (not color-only), and TOC/LOF/LOT fields refreshed (Ctrl+A → F9)" },
  { id: "submission", label: "Exported as a single Adobe PDF under 1,000 MB for ProQuest ETD Administrator alongside the Approval & Deposit Agreement" },
];

export function UmnChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-4">
        <div>
          <h3 className="font-heading text-base font-bold text-[#0f172a]">
            University of Minnesota formatting checklist
          </h3>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Interactive checklist stored in your current browser session only
          </p>
        </div>
        <span className="rounded-md bg-[#eef2ff] px-2.5 py-1 text-xs font-semibold text-[#4338ca]">
          {completedCount} / {UMN_CHECKLIST_ITEMS.length} checked
        </span>
      </div>
      <ul className="mt-4 divide-y divide-[#f1f5f9]">
        {UMN_CHECKLIST_ITEMS.map((item) => {
          const isDone = Boolean(checked[item.id]);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className="flex w-full items-start gap-3 py-3 text-left text-sm transition-colors hover:text-[#0f172a]"
              >
                {isDone ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#64748b]" />
                )}
                <span className={isDone ? "line-through text-[#64748b]" : "text-[#334155]"}>
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
