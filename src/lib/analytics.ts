/**
 * Privacy-friendly analytics helper.
 *
 * Completely disabled by default until an actual analytics provider
 * is configured by the site owner. Never transmits document filenames,
 * document contents, student names, thesis titles, or personal metadata.
 */
export type AnalyticsEventName =
  | "formatter_opened"
  | "document_selected"
  | "sample_thesis_loaded"
  | "university_preset_selected"
  | "formatting_analysis_completed"
  | "formatting_applied"
  | "word_document_downloaded"
  | "formatting_error_category"
  | "guide_to_formatter_clicked";

export const ANALYTICS_CONFIG = {
  enabled: false,
  provider: "none" as "none" | "plausible" | "cloudflare",
};

export function trackEvent(
  _event: AnalyticsEventName,
  _props?: Record<string, string | number | boolean>
): void {
  if (!ANALYTICS_CONFIG.enabled) return;
  // Provider integration hook goes here once enabled by owner.
}
