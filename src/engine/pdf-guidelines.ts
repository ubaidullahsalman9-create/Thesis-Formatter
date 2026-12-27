import { createDefaultRuleSet, type FormattingRuleSet } from "./schema";

export interface DetectedPdfRule {
  id: string;
  label: string;
  detectedValue: string;
  confidence: "high" | "medium" | "ambiguous";
  sourceSnippet: string;
  appliedToRulePath: string;
}

export interface PdfGuidelineExtractionResult {
  extractedText: string;
  pageCount: number;
  isLikelyScanned: boolean;
  detectedRules: DetectedPdfRule[];
  warnings: string[];
  ruleSet: FormattingRuleSet;
}

/**
 * Deterministic regex-based parser for university guideline text extracted via PDF.js.
 * Never invents missing requirements or silently applies uncertain rules.
 */
export function parseGuidelineTextToRules(
  extractedText: string,
  pageCount: number,
  fileName: string
): PdfGuidelineExtractionResult {
  const ruleSet = createDefaultRuleSet();
  ruleSet.id = `pdf-${Date.now()}`;
  ruleSet.name = `Extracted from ${fileName}`;
  ruleSet.description = `Rules deterministically parsed from ${fileName}. Review and confirm all values before applying.`;
  ruleSet.sourceType = "pdf-extracted";

  const detectedRules: DetectedPdfRule[] = [];
  const warnings: string[] = [];

  const cleanText = extractedText.replace(/\s+/g, " ").trim();
  const isLikelyScanned = cleanText.length < 80;

  if (isLikelyScanned) {
    warnings.push(
      "Very little selectable text was found in this PDF. It may be a scanned document. Please use manual rule configuration or a university preset."
    );
    return {
      extractedText,
      pageCount,
      isLikelyScanned: true,
      detectedRules,
      warnings,
      ruleSet,
    };
  }

  // 1. Page Size (A4 or Letter)
  const hasA4 = /\bA4\b/i.test(cleanText);
  const hasLetter = /\b(US\s+Letter|Letter\s+size|8\.5\s*[x×]\s*11)\b/i.test(cleanText);
  if (hasA4 && !hasLetter) {
    ruleSet.page.size = "A4";
    detectedRules.push({
      id: "pdf-page-size",
      label: "Page Size",
      detectedValue: "A4",
      confidence: "high",
      sourceSnippet: extractSnippet(cleanText, /\bA4\b/i),
      appliedToRulePath: "page.size",
    });
  } else if (hasLetter && !hasA4) {
    ruleSet.page.size = "Letter";
    detectedRules.push({
      id: "pdf-page-size",
      label: "Page Size",
      detectedValue: "Letter",
      confidence: "high",
      sourceSnippet: extractSnippet(cleanText, /\b(US\s+Letter|Letter\s+size|8\.5\s*[x×]\s*11)\b/i),
      appliedToRulePath: "page.size",
    });
  } else if (hasA4 && hasLetter) {
    warnings.push("Both A4 and Letter were mentioned in the PDF. Please verify the intended page size manually.");
  }

  // 2. Font Family
  const knownFonts = ["Times New Roman", "Arial", "Calibri", "Georgia", "Garamond", "Cambria", "Helvetica"];
  const foundFonts = knownFonts.filter((f) => new RegExp(`\\b${f}\\b`, "i").test(cleanText));
  if (foundFonts.length === 1) {
    ruleSet.body.fontFamily = foundFonts[0];
    detectedRules.push({
      id: "pdf-font-family",
      label: "Body Font Family",
      detectedValue: foundFonts[0],
      confidence: "high",
      sourceSnippet: extractSnippet(cleanText, new RegExp(`\\b${foundFonts[0]}\\b`, "i")),
      appliedToRulePath: "body.fontFamily",
    });
  } else if (foundFonts.length > 1) {
    ruleSet.body.fontFamily = foundFonts[0];
    detectedRules.push({
      id: "pdf-font-family",
      label: "Body Font Family",
      detectedValue: foundFonts[0],
      confidence: "ambiguous",
      sourceSnippet: `Multiple fonts mentioned: ${foundFonts.join(", ")}`,
      appliedToRulePath: "body.fontFamily",
    });
    warnings.push(`Multiple fonts detected (${foundFonts.join(", ")}). Please confirm the required body font.`);
  }

  // 3. Body Font Size (e.g. "12 pt", "12-point", "11pt")
  const fontSizeMatches = [...cleanText.matchAll(/\b(10|11|12)\s*[-\s]?(?:pt|point|points)\b/gi)];
  if (fontSizeMatches.length > 0) {
    const sizes = Array.from(new Set(fontSizeMatches.map((m) => parseInt(m[1], 10))));
    const primarySize = sizes[0];
    ruleSet.body.fontSizePt = primarySize;
    detectedRules.push({
      id: "pdf-font-size",
      label: "Body Font Size",
      detectedValue: `${primarySize} pt`,
      confidence: sizes.length === 1 ? "high" : "ambiguous",
      sourceSnippet: extractSnippet(cleanText, /\b(10|11|12)\s*[-\s]?(?:pt|point|points)\b/i),
      appliedToRulePath: "body.fontSizePt",
    });
  }

  // 4. Line Spacing ("double-spaced", "1.5 line spacing", "single spacing")
  if (/\b(1\.5|one\s+and\s+a\s+half)\s*(?:line\s*)?spac/i.test(cleanText)) {
    ruleSet.body.lineSpacing = 1.5;
    detectedRules.push({
      id: "pdf-line-spacing",
      label: "Line Spacing",
      detectedValue: "1.5x",
      confidence: "high",
      sourceSnippet: extractSnippet(cleanText, /\b(1\.5|one\s+and\s+a\s+half)\s*(?:line\s*)?spac/i),
      appliedToRulePath: "body.lineSpacing",
    });
  } else if (/\bdouble[-\s]*(?:line\s*)?spac/i.test(cleanText)) {
    ruleSet.body.lineSpacing = 2.0;
    detectedRules.push({
      id: "pdf-line-spacing",
      label: "Line Spacing",
      detectedValue: "2.0x (Double)",
      confidence: "high",
      sourceSnippet: extractSnippet(cleanText, /\bdouble[-\s]*(?:line\s*)?spac/i),
      appliedToRulePath: "body.lineSpacing",
    });
  }

  // 5. Margins (inches or cm/mm)
  const leftMarginIn = cleanText.match(/left\s+margin[s]?\s*(?:of|:)?\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|")/i);
  const rightMarginIn = cleanText.match(/right\s+margin[s]?\s*(?:of|:)?\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|")/i);
  const topMarginIn = cleanText.match(/top\s+margin[s]?\s*(?:of|:)?\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|")/i);
  const bottomMarginIn = cleanText.match(/bottom\s+margin[s]?\s*(?:of|:)?\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|")/i);
  const allMarginsIn = cleanText.match(/(?:all\s+margins|margins?\s+of)\s*(\d+(?:\.\d+)?)\s*(?:in|inch|inches|")/i);

  if (allMarginsIn) {
    const val = clampMargin(parseFloat(allMarginsIn[1]));
    ruleSet.page.margins.topInches = val;
    ruleSet.page.margins.bottomInches = val;
    ruleSet.page.margins.leftInches = val;
    ruleSet.page.margins.rightInches = val;
    detectedRules.push({
      id: "pdf-all-margins",
      label: "All Margins",
      detectedValue: `${val} in`,
      confidence: "medium",
      sourceSnippet: allMarginsIn[0],
      appliedToRulePath: "page.margins",
    });
  }

  if (leftMarginIn) {
    const val = clampMargin(parseFloat(leftMarginIn[1]));
    ruleSet.page.margins.leftInches = val;
    detectedRules.push({
      id: "pdf-left-margin",
      label: "Left Margin",
      detectedValue: `${val} in`,
      confidence: "high",
      sourceSnippet: leftMarginIn[0],
      appliedToRulePath: "page.margins.leftInches",
    });
  }
  if (rightMarginIn) {
    const val = clampMargin(parseFloat(rightMarginIn[1]));
    ruleSet.page.margins.rightInches = val;
    detectedRules.push({
      id: "pdf-right-margin",
      label: "Right Margin",
      detectedValue: `${val} in`,
      confidence: "high",
      sourceSnippet: rightMarginIn[0],
      appliedToRulePath: "page.margins.rightInches",
    });
  }
  if (topMarginIn) {
    const val = clampMargin(parseFloat(topMarginIn[1]));
    ruleSet.page.margins.topInches = val;
    detectedRules.push({
      id: "pdf-top-margin",
      label: "Top Margin",
      detectedValue: `${val} in`,
      confidence: "high",
      sourceSnippet: topMarginIn[0],
      appliedToRulePath: "page.margins.topInches",
    });
  }
  if (bottomMarginIn) {
    const val = clampMargin(parseFloat(bottomMarginIn[1]));
    ruleSet.page.margins.bottomInches = val;
    detectedRules.push({
      id: "pdf-bottom-margin",
      label: "Bottom Margin",
      detectedValue: `${val} in`,
      confidence: "high",
      sourceSnippet: bottomMarginIn[0],
      appliedToRulePath: "page.margins.bottomInches",
    });
  }

  if (detectedRules.length === 0) {
    warnings.push(
      "No standard formatting patterns (margins, fonts, sizes, spacing) could be deterministically matched. Please configure rules manually."
    );
  }

  return {
    extractedText,
    pageCount,
    isLikelyScanned: false,
    detectedRules,
    warnings,
    ruleSet,
  };
}

function clampMargin(val: number): number {
  if (Number.isNaN(val)) return 1.0;
  return Math.max(0.25, Math.min(3.5, Math.round(val * 100) / 100));
}

function extractSnippet(text: string, regex: RegExp): string {
  const match = text.match(regex);
  if (!match || match.index === undefined) return "";
  const start = Math.max(0, match.index - 40);
  const end = Math.min(text.length, match.index + match[0].length + 60);
  return (start > 0 ? "..." : "") + text.slice(start, end) + (end < text.length ? "..." : "");
}
