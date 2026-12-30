"use client";

import { useState } from "react";
import { CheckSquare, Square } from "lucide-react";

const UW_CHECKLIST_ITEMS = [
  { id: "margins", label: "Margins are at least 1.0\" on all four sides (top, bottom, left, right)" },
  { id: "font", label: "Main body text uses a legible typeface of at least 12 pt" },
  { id: "spacing", label: "Main text is double-spaced (2.0x); long quotes, footnotes, and references may be single-spaced with spacing between entries" },
  { id: "title-page", label: "Title page is unnumbered and matches Master's centered layout or Doctoral title + MM/DD/YYYY defense & committee block" },
  { id: "copyright", label: "Optional Copyright page (if included) follows the title page and has no page number" },
  { id: "prelim-num", label: "First numbered preliminary page begins at lowercase Roman numeral i in the upper-right (1\" from top and side)" },
  { id: "main-num", label: "Main text restarts at Arabic numeral 1 in the upper-right (>=0.5\" from top, 1\" from side) and continues through appendices" },
  { id: "no-headers", label: "No running headers (other than page numbers) and no decorative page borders" },
  { id: "landscape", label: "Any landscaped pages keep page numbers in portrait-style position (verified in Word)" },
  { id: "accessibility", label: "Ordered Word headings, image alt text, accessible tables, and Microsoft Word Accessibility Checker run before PDF export" },
];

export function UwMadisonChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-4">
        <div>
          <h3 className="font-heading text-base font-bold text-[#0f172a]">
            UW–Madison thesis &amp; dissertation checklist
          </h3>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Interactive checklist stored in your current browser session only
          </p>
        </div>
        <span className="rounded-md bg-[#eef2ff] px-2.5 py-1 text-xs font-semibold text-[#4338ca]">
          {completedCount} / {UW_CHECKLIST_ITEMS.length} checked
        </span>
      </div>
      <ul className="mt-4 divide-y divide-[#f1f5f9]">
        {UW_CHECKLIST_ITEMS.map((item) => {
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
