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
      if (
        degreeFilter === "phd" &&
        !(p.degreeProgram || "").toLowerCase().includes("phd") &&
        !(p.degreeProgram || "").toLowerCase().includes("doctoral")
      ) {
        return false;
      }
      if (
        degreeFilter === "masters" &&
        !(p.degreeProgram || "").toLowerCase().includes("master")
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.universityName.toLowerCase().includes(q) ||
        (p.abbreviation || "").toLowerCase().includes(q) ||
        (p.aliases || []).some((a) => a.toLowerCase().includes(q)) ||
        (p.campus || "").toLowerCase().includes(q) ||
        (p.state || "").toLowerCase().includes(q) ||
        (p.graduateSchool || "").toLowerCase().includes(q)
      );
    });
  }, [realUniversities, query, degreeFilter]);

  return (
    <div>
      {/* Search & Filter Bar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748b]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by university name or abbreviation (e.g., UT Austin, TAMU, UCLA)..."
            aria-label="Search universities"
            className="w-full rounded-lg border border-[#e2e8f0] bg-white py-2.5 pl-10 pr-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#4338ca] focus:outline-none"
          />
        </div>
        <select
          value={degreeFilter}
          onChange={(e) => setDegreeFilter(e.target.value)}
          aria-label="Filter by degree type"
          className="rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-2.5 text-sm text-[#0f172a]"
        >
          <option value="all">All degrees</option>
          <option value="phd">Doctoral / PhD</option>
          <option value="masters">Master&apos;s thesis</option>
        </select>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#e2e8f0] bg-white p-10 text-center">
          <p className="font-heading text-base font-semibold text-[#0f172a]">
            No matching university found
          </p>
          <p className="mt-1.5 text-sm text-[#334155]">
            You can upload your university&apos;s guideline PDF or Word template directly
            in the formatter.
          </p>
          <Link
            href="/thesis-formatter/"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4338ca] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3730a3]"
          >
            Format with custom guidelines
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((preset) => (
            <div
              key={preset.id}
              className="flex h-full flex-col justify-between rounded-xl border border-[#e2e8f0] bg-white p-5 transition-all hover:border-[#4338ca] hover:shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-heading text-base font-semibold text-[#0f172a]">
                    {preset.universityName}
                  </h2>
                  {preset.abbreviation && (
                    <span className="shrink-0 rounded-md bg-[#eef2ff] px-2 py-0.5 text-[11px] font-semibold text-[#4338ca]">
                      {preset.abbreviation}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#64748b]">
                  {preset.graduateSchool || preset.campus}
                </p>
                {preset.degreeProgram && (
                  <p className="mt-2.5 text-xs font-medium text-[#334155]">
                    {preset.degreeProgram}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#f1f5f9] pt-3.5 text-xs font-semibold">
                <Link
                  href={`/thesis-formatting/${preset.slug}/`}
                  className="text-[#334155] hover:text-[#0f172a]"
                >
                  Formatting guidelines
                </Link>
                <Link
                  href={`/thesis-formatter/?preset=${preset.id}`}
                  className="inline-flex items-center gap-1 text-[#4338ca] hover:text-[#3730a3] hover:underline"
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
