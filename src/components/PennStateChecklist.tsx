"use client";

import { useState } from "react";
import { CheckSquare, Square } from "lucide-react";

const CHECKLIST_ITEMS = [
  {
    id: "margins",
    label: "Margins are at least 0.75\" or 1.0\" on all sides (consistent across all sections)",
  },
  {
    id: "typography",
    label: "Body text uses a standard 10–12 pt typeface; headings are 18 pt or smaller",
  },
  {
    id: "spacing",
    label: "Main text uses consistent single (1.0x), 1.5x, or double (2.0x) line spacing",
  },
  {
    id: "title-page",
    label: "Title page uses ALL CAPS title, exact LionPATH name, major, and conferral month/year (May, August, or December)",
  },
  {
    id: "committee-page",
    label: "Committee page (page ii) lists professorial titles without \"Dr.\", \"Ph.D.\", duplicate names, or signatures",
  },
  {
    id: "roman-arabic",
    label: "Front matter uses lowercase Roman numerals (i hidden, ii Committee, iii Abstract); Chapter 1 restarts at Arabic 1",
  },
  {
    id: "page-num-pos",
    label: "Page numbers are upper-right, lower-right, or centered (never on the left), with no running headers",
  },
  {
    id: "toc-exclusions",
    label: "Title Page, Committee Page, Abstract, and Vita are excluded from the Table of Contents",
  },
  {
    id: "toc-refresh",
    label: "Table of Contents, List of Figures, and List of Tables fields refreshed in Word (Ctrl+A then F9)",
  },
  {
    id: "vita",
    label: "Doctoral only: 1-page unnumbered Vita placed as the final page of the dissertation",
  },
];

export function PennStateChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-4">
        <div>
          <h3 className="font-heading text-base font-bold text-[#0f172a]">
            Pre-submission format review checklist
          </h3>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Interactive checklist stored in your current browser session only
          </p>
        </div>
        <span className="rounded-md bg-[#eef2ff] px-2.5 py-1 text-xs font-semibold text-[#4338ca]">
          {completedCount} / {CHECKLIST_ITEMS.length} checked
        </span>
      </div>

      <ul className="mt-4 divide-y divide-[#f1f5f9]">
        {CHECKLIST_ITEMS.map((item) => {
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
