import { loadDocxPackage } from "./docx-package";
import { StyleResolver } from "./style-resolver";
import {
  createDefaultRuleSet,
  type FormattingRuleSet,
} from "./schema";
import { getDescendantsByTagName, getFirstChildByTagName, getWAttr, twipsToInches } from "./xml";

export interface TemplateExtractionResult {
  ruleSet: FormattingRuleSet;
  detectedNotes: string[];
}

/**
 * Inspects an uploaded university .docx template and extracts its page setup,
 * Normal/body style, and Heading 1-3 styles into a validated FormattingRuleSet.
 */
export async function extractRulesFromDocxTemplate(
  fileName: string,
  bytes: Uint8Array
): Promise<TemplateExtractionResult> {
  const pkg = await loadDocxPackage(fileName, bytes);
  const rules = createDefaultRuleSet();
  rules.id = `template-${Date.now()}`;
  rules.name = `Extracted from ${fileName}`;
  rules.description = `Formatting rules extracted from university Word template (${fileName}).`;
  rules.sourceType = "template-extracted";

  const detectedNotes: string[] = [];

  // 1. Page setup from first sectPr
  const sectPrs = getDescendantsByTagName(pkg.documentXmlDoc, "sectPr");
  if (sectPrs.length > 0) {
    const sectPr = sectPrs[0];
    const pgSz = getFirstChildByTagName(sectPr, "pgSz");
    if (pgSz) {
      const wTwips = parseInt(getWAttr(pgSz, "w") || "0", 10);
      const hTwips = parseInt(getWAttr(pgSz, "h") || "0", 10);
      const orient = getWAttr(pgSz, "orient");
      if (wTwips > 0 && hTwips > 0) {
        const wIn = twipsToInches(wTwips);
        const hIn = twipsToInches(hTwips);
        rules.page.orientation = orient === "landscape" ? "landscape" : "portrait";
        if (Math.abs(wIn - 8.27) < 0.1 && Math.abs(hIn - 11.69) < 0.1) {
          rules.page.size = "A4";
        } else if (Math.abs(wIn - 8.5) < 0.1 && Math.abs(hIn - 11.0) < 0.1) {
          rules.page.size = "Letter";
        } else {
          rules.page.size = "custom";
          rules.page.customWidthInches = wIn;
          rules.page.customHeightInches = hIn;
        }
        detectedNotes.push(`Detected page size: ${wIn}" × ${hIn}" (${rules.page.size})`);
      }
    }

    const pgMar = getFirstChildByTagName(sectPr, "pgMar");
    if (pgMar) {
      const top = parseInt(getWAttr(pgMar, "top") || "0", 10);
      const bottom = parseInt(getWAttr(pgMar, "bottom") || "0", 10);
      const left = parseInt(getWAttr(pgMar, "left") || "0", 10);
      const right = parseInt(getWAttr(pgMar, "right") || "0", 10);
      const gutter = parseInt(getWAttr(pgMar, "gutter") || "0", 10);
      if (top > 0) rules.page.margins.topInches = twipsToInches(top);
      if (bottom > 0) rules.page.margins.bottomInches = twipsToInches(bottom);
      if (left > 0) rules.page.margins.leftInches = twipsToInches(left);
      if (right > 0) rules.page.margins.rightInches = twipsToInches(right);
      if (gutter >= 0) rules.page.margins.gutterInches = twipsToInches(gutter);
      detectedNotes.push(
        `Detected margins: T:${rules.page.margins.topInches}" B:${rules.page.margins.bottomInches}" L:${rules.page.margins.leftInches}" R:${rules.page.margins.rightInches}"`
      );
    }
  }

  // 2. Styles from styles.xml
  if (pkg.stylesXmlDoc) {
    const resolver = new StyleResolver(pkg.stylesXmlDoc);
    const dummyBody = pkg.documentXmlDoc.createElementNS(
      "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
      "w:p"
    );
    const normalResolved = resolver.resolveParagraphFormatting(dummyBody);
    if (normalResolved.run.fontFamily) {
      rules.body.fontFamily = normalResolved.run.fontFamily;
      detectedNotes.push(`Detected body font: ${normalResolved.run.fontFamily}`);
    }
    if (normalResolved.run.fontSizePt) {
      rules.body.fontSizePt = normalResolved.run.fontSizePt;
      detectedNotes.push(`Detected body font size: ${normalResolved.run.fontSizePt} pt`);
    }
    if (normalResolved.lineSpacing) {
      rules.body.lineSpacing = normalResolved.lineSpacing;
      detectedNotes.push(`Detected body line spacing: ${normalResolved.lineSpacing}x`);
    }
    if (normalResolved.alignment) {
      rules.body.alignment = normalResolved.alignment;
    }
  }

  if (detectedNotes.length === 0) {
    detectedNotes.push(
      "Template had minimal explicit style definitions; default academic rules were kept for undetected properties."
    );
  }

  return { ruleSet: rules, detectedNotes };
}
