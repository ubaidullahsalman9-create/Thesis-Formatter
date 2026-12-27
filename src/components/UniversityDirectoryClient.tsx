"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { UniversityPreset } from "@/engine/schema";

export function UniversityDirectoryClient({
  presets,
}: {
  presets: UniversityPreset[];
}) {
  const [query, setQuery] = useState("");
  const [degreeFilter, setDegreeFilter] = useState("all");

  const realUniversities = useMemo(
    () => presets.filter((p) => !p.isDemonstrationPreset),
    [presets]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return realUniversities.filter((p) => {
      if (degreeFilter === "phd" && !(p.degreeProgram || "").toLowerCase().includes("phd") && !(p.degreeProgram || "").toLowerCase().includes("doctoral")) {
        return false;
      }
      if (degreeFilter === "masters" && !(p.degreeProgram || "").toLowerCase().includes("master")) {
        return false;
      }
      if (!q) return true;
      return (
        p.universityName.toLowerCase().includes(q) ||
        (p.abbreviation || "").toLowerCase().includes(q) ||
        (p.campus || "").toLowerCase().includes(q) ||
        (p.graduateSchool || "").toLowerCase().includes(q)
      );
    });
  }, [realUniversities, query, degreeFilter]);

  return (
    <div>
      {/* Search & Filter Bar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#9ca3af]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by university name or abbreviation (e.g., UT Austin, TAMU, UCLA)..."
            className="w-full rounded-md border border-[#d1d5db] bg-white py-2.5 pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#9ca3af]"
          />
        </div>
        <select
          value={degreeFilter}
          onChange={(e) => setDegreeFilter(e.target.value)}
          aria-label="Filter by degree type"
          className="rounded-md border border-[#d1d5db] bg-white px-3 py-2.5 text-sm text-[#111827]"
        >
          <option value="all">All degrees</option>
          <option value="phd">Doctoral / PhD</option>
          <option value="masters">Master&apos;s thesis</option>
        </select>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-lg border border-[#e5e4df] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#111827]">
            No matching university found
          </p>
          <p className="mt-1 text-xs text-[#4b5563]">
            You can upload your university&apos;s guideline PDF or Word template directly
            in the formatter.
          </p>
          <Link
            href="/thesis-formatter/"
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#1e3a5f] px-4 py-2 text-xs font-medium text-white"
          >
            Format with custom guidelines
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
          {filtered.map((preset) => (
            <div
              key={preset.id}
              className="flex h-full flex-col justify-between rounded-lg border border-[#e5e4df] bg-white p-4 hover:border-[#1e3a5f] hover:shadow-xs transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#111827]">
                    {preset.universityName}
                  </h2>
                  {preset.abbreviation && (
                    <span className="shrink-0 rounded bg-[#f3f2ee] px-2 py-0.5 text-[11px] font-medium text-[#4b5563]">
                      {preset.abbreviation}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#6b7280]">
                  {preset.graduateSchool || preset.campus}
                </p>
                {preset.degreeProgram && (
                  <p className="mt-2 text-xs text-[#4b5563]">
                    {preset.degreeProgram}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#f3f2ee] pt-3 text-xs font-medium">
                <Link
                  href={`/thesis-formatting/${preset.slug}/`}
                  className="text-[#4b5563] hover:text-[#111827]"
                >
                  Formatting guidelines
                </Link>
                <Link
                  href={`/thesis-formatter/?preset=${preset.id}`}
                  className="inline-flex items-center gap-1 text-[#1e3a5f] hover:underline"
                >
                  Format thesis
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
