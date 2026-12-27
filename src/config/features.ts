/**
 * Future commercial & feature configuration.
 *
 * NOTE: The current MVP is 100% free and browser-only with no accounts,
 * no backend, and no payment processing.
 * Secure paid access and payment verification in future versions will require
 * a trusted server-side service (never client-side-only paywalls).
 */
export interface FeatureTierConfig {
  id: "free" | "pro-planned";
  name: string;
  availableNow: boolean;
  priceLabel: string;
  capabilities: string[];
}

export const FEATURE_TIERS: FeatureTierConfig[] = [
  {
    id: "free",
    name: "Browser MVP (Current)",
    availableNow: true,
    priceLabel: "Free",
    capabilities: [
      "Local DOCX validation & security checks",
      "Formatting analysis & issue report",
      "Basic & academic formatting (margins, fonts, spacing, headings, references)",
      "PDF guideline deterministic text extraction",
      "Word template style inspection",
      "Valid formatted DOCX download",
    ],
  },
  {
    id: "pro-planned",
    name: "Future Commercial Tier (Planned)",
    availableNow: false,
    priceLabel: "Configurable (Future)",
    capabilities: [
      "Verified university preset library",
      "Advanced compliance audit reports",
      "Batch multi-document formatting",
      "Optional human formatting verification",
    ],
  },
];
