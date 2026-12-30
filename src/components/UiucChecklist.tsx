"use client";

import { useState } from "react";
import { CheckSquare, Square } from "lucide-react";

const UIUC_CHECKLIST_ITEMS = [
  { id: "title-page", label: "Title page uses 1\" margins, 10 or 12 pt font, title case, bold title only, and no page number" },
  { id: "margins", label: "All body margins are at least 1.0\" on all four sides" },
  { id: "fonts", label: "Main body text uses a consistent legible 10–12 pt font (no script or decorative fonts)" },
  { id: "left-align", label: "Main body text is left-aligned (no full justification)" },
  { id: "spacing", label: "Main body line spacing is consistent between 1.5x and 2.0x" },
  { id: "abstract", label: "Required English Abstract placed immediately after Title Page without images or footnotes" },
  { id: "arabic-num", label: "Continuous Arabic numbering: Abstract starts at 2 (or 3 with Copyright page) and never restarts at Chapter 1" },
  { id: "headings", label: "Heading 1 for Title only; Heading 2 for Chapters/Major sections; Heading 3 for first-level subheadings" },
  { id: "toc", label: "Table of Contents includes only Heading 2–3 entries after the TOC (excludes Abstract, Acknowledgments, TOC)" },
  { id: "lof-lot", label: "No List of Figures or List of Tables included unless Thesis Office exception approved" },
  { id: "accessibility", label: "Alt text on figures, row/column headers on tables, tagged PDF export, and source file ready (required Jan 1, 2027)" },
];

export function UiucChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-4">
        <div>
          <h3 className="font-heading text-base font-bold text-[#0f172a]">
            UIUC thesis &amp; dissertation deposit checklist
          </h3>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Interactive checklist stored in your current browser session only
          </p>
        </div>
        <span className="rounded-md bg-[#eef2ff] px-2.5 py-1 text-xs font-semibold text-[#4338ca]">
          {completedCount} / {UIUC_CHECKLIST_ITEMS.length} checked
        </span>
      </div>
      <ul className="mt-4 divide-y divide-[#f1f5f9]">
        {UIUC_CHECKLIST_ITEMS.map((item) => {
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
