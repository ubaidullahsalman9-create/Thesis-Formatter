import { UniversityPresetSchema, type UniversityPreset } from "../schema";
import utAustinRaw from "./ut-austin.json";
import texasAmRaw from "./texas-am.json";
import ufRaw from "./university-of-florida.json";
import umichRaw from "./university-of-michigan.json";
import osuRaw from "./ohio-state.json";
import uclaRaw from "./ucla.json";
import purdueRaw from "./purdue.json";
import uscRaw from "./usc.json";
import pennStateRaw from "./penn-state.json";
import uwMadisonRaw from "./uw-madison.json";
import uiucRaw from "./uiuc.json";
import umnRaw from "./university-of-minnesota.json";
import genericDemoRaw from "./generic-academic-demo.json";
import nustRaw from "./nust-ms-phd.json";
import comsatsRaw from "./comsats-ms-phd.json";
import puRaw from "./pu-phd-mphil.json";

const RAW_ALL_PRESETS = [
  utAustinRaw,
  texasAmRaw,
  ufRaw,
  umichRaw,
  osuRaw,
  uclaRaw,
  purdueRaw,
  uscRaw,
  pennStateRaw,
  uwMadisonRaw,
  uiucRaw,
  umnRaw,
  genericDemoRaw,
  // Preserved internally; hidden from public selector, SEO pages, and sitemap until approved
  nustRaw,
  comsatsRaw,
  puRaw,
];

export const ALL_UNIVERSITY_PRESETS: UniversityPreset[] = RAW_ALL_PRESETS.map((raw) =>
  UniversityPresetSchema.parse(raw)
);

export const UNIVERSITY_PRESETS: UniversityPreset[] = ALL_UNIVERSITY_PRESETS.filter(
  (p) => p.isPublic !== false
);

export function getPresetById(id: string): UniversityPreset | undefined {
  return ALL_UNIVERSITY_PRESETS.find((p) => p.id === id);
}

export function getPresetBySlug(slug: string): UniversityPreset | undefined {
  return UNIVERSITY_PRESETS.find((p) => p.slug === slug);
}

export function searchUniversityPresets(
  query: string,
  countryFilter?: string
): UniversityPreset[] {
  const q = query.trim().toLowerCase();
  const c = (countryFilter || "").trim().toLowerCase();

  return UNIVERSITY_PRESETS.filter((p) => {
    if (c && c !== "all" && p.country.toLowerCase() !== c) {
      return false;
    }
    if (!q) return true;
    return (
      p.universityName.toLowerCase().includes(q) ||
      (p.abbreviation || "").toLowerCase().includes(q) ||
      (p.aliases || []).some((a) => a.toLowerCase().includes(q)) ||
      (p.campus || "").toLowerCase().includes(q) ||
      (p.state || "").toLowerCase().includes(q) ||
      (p.graduateSchool || "").toLowerCase().includes(q) ||
      (p.department || "").toLowerCase().includes(q) ||
      (p.degreeProgram || "").toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q)
    );
  });
}
