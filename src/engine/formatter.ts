import {
  getChildElementsByTagName,
  getDescendantsByTagName,
  getFirstChildByTagName,
  getOrCreateWChild,
  getWAttr,
  inchesToTwips,
  lineSpacingToWLine,
  PPR_CHILD_ORDER,
  ptToHalfPoints,
  ptToTwips,
  removeWAttr,
  RPR_CHILD_ORDER,
  SECTPR_CHILD_ORDER,
  setWAttr,
} from "./xml";
import {
  PAGE_DIMENSIONS_INCHES,
  type Alignment,
  type FormattingRuleSet,
  type HeadingStyleRule,
  type UserTitlePageMetadata,
} from "./schema";
import type { LoadedDocxPackage } from "./docx-package";
import { StyleResolver } from "./style-resolver";
import {
  classifyDocumentParagraphs,
  type ClassifiedParagraph,
  type ParagraphRole,
} from "./structure-detector";
import { applyVisiblePageNumbering } from "./ooxml-pagination";
import { applyTitlePageFormatting } from "./title-page";

export interface AppliedCorrection {
  id: string;
  category: string;
  description: string;
  before: string;
  after: string;
  count: number;
}

export interface FormattingExecutionResult {
  appliedCorrections: AppliedCorrection[];
  warnings: string[];
  preservedNotes: string[];
}

export async function applyFormattingRules(
  pkg: LoadedDocxPackage,
  rules: FormattingRuleSet,
  selectedRuleKeys?: Set<string>,
  manualOverrides?: Record<number, ParagraphRole>,
  userTitleMeta?: Partial<UserTitlePageMetadata>
): Promise<FormattingExecutionResult> {
  const appliedCorrections: AppliedCorrection[] = [];
  const warnings: string[] = [];
  const preservedNotes: string[] = [
    "Original text content, tables, equations, images, footnotes, endnotes, hyperlinks, and bookmarks were preserved.",
  ];

  const isEnabled = (key: string, defaultFlag: boolean) => {
    if (!defaultFlag) return false;
    if (!selectedRuleKeys) return true;
    return selectedRuleKeys.has(key);
  };

  const styleResolver = new StyleResolver(pkg.stylesXmlDoc);
  const classified = classifyDocumentParagraphs(
    pkg.documentXmlDoc,
    styleResolver,
    manualOverrides
  );

  // 1. Page Setup & Margins
  if (isEnabled("page.size", rules.page.enabled) || isEnabled("page.margins", rules.page.enabled && rules.page.margins.enabled)) {
    applyPageSetup(
      pkg.documentXmlDoc,
      rules,
      isEnabled("page.size", rules.page.enabled),
      isEnabled("page.margins", rules.page.enabled && rules.page.margins.enabled),
      appliedCorrections
    );
  }

  // 2. Body Text & Appendix Formatting (preliminary/title pages are intentionally left untouched)
  if (rules.body.enabled) {
    const bodyParagraphs = classified.filter(
      (p) => p.role === "body" || p.role === "appendix"
    );
    applyBodyFormatting(
      pkg.documentXmlDoc,
      pkg.stylesXmlDoc,
      bodyParagraphs,
      rules,
      isEnabled,
      appliedCorrections
    );
  }

  // 2b. Abstract Formatting
  if (rules.abstract?.enabled && isEnabled("abstract", true)) {
    const abstractParagraphs = classified.filter((p) => p.role === "abstract");
    if (abstractParagraphs.length > 0) {
      applyAbstractFormatting(
        pkg.documentXmlDoc,
        abstractParagraphs,
        rules.abstract,
        appliedCorrections
      );
    }
  }

  // 3. Heading Styles (H1, H2, H3)
  const chapterTopExtraPt =
    rules.page.margins.chapterOpeningTopMarginInches &&
    rules.page.margins.chapterOpeningTopMarginInches > rules.page.margins.topInches
      ? Math.round(
          (rules.page.margins.chapterOpeningTopMarginInches -
            rules.page.margins.topInches) *
            72
        )
      : 0;

  applyHeadingFormatting(
    pkg.documentXmlDoc,
    pkg.stylesXmlDoc,
    classified.filter((p) => p.role === "heading1"),
    "Heading1",
    "Heading 1",
    rules.headings.h1,
    isEnabled("headings.h1", rules.headings.h1.enabled),
    appliedCorrections,
    chapterTopExtraPt
  );
  applyHeadingFormatting(
    pkg.documentXmlDoc,
    pkg.stylesXmlDoc,
    classified.filter((p) => p.role === "heading2"),
    "Heading2",
    "Heading 2",
    rules.headings.h2,
    isEnabled("headings.h2", rules.headings.h2.enabled),
    appliedCorrections
  );
  applyHeadingFormatting(
    pkg.documentXmlDoc,
    pkg.stylesXmlDoc,
    classified.filter((p) => p.role === "heading3"),
    "Heading3",
    "Heading 3",
    rules.headings.h3,
    isEnabled("headings.h3", rules.headings.h3.enabled),
    appliedCorrections
  );

  // 3b. UIUC Heading Hierarchy Mapping (demote non-title Heading 1 -> Heading 2 when enabled)
  if (rules.preliminaryPages?.uiucHeadingHierarchy && isEnabled("headings.uiucHierarchy", true)) {
    const nonTitleH1 = classified.filter(
      (p) =>
        p.role === "heading1" &&
        p.index > 15 &&
        !/^title$/i.test(p.resolved.styleId || "")
    );
    for (const cp of nonTitleH1) {
      const pPr = getOrCreateWChild(cp.element, pkg.documentXmlDoc, "pPr", PPR_CHILD_ORDER);
      const pStyle = getOrCreateWChild(pPr, pkg.documentXmlDoc, "pStyle", PPR_CHILD_ORDER);
      setWAttr(pStyle, "val", "Heading2");
      getOrCreateWChild(pPr, pkg.documentXmlDoc, "pageBreakBefore", PPR_CHILD_ORDER);
      cp.role = "heading2";
    }
    if (nonTitleH1.length > 0) {
      appliedCorrections.push({
        id: "applied-uiuc-heading-hierarchy",
        category: "Headings",
        description: "Mapped chapter-level headings to Heading 2 (Heading 1 reserved for Title Page)",
        before: "Heading 1 on chapter headings",
        after: "Heading 2 with new-page chapter start",
        count: nonTitleH1.length,
      });
    }
  }

  // 4. References
  if (isEnabled("references.hangingIndentInches", rules.references.enabled)) {
    const refs = classified.filter((p) => p.role === "reference");
    if (refs.length > 0) {
      applyReferencesFormatting(pkg.documentXmlDoc, refs, rules, appliedCorrections);
    }
  }

  // 5. Captions
  if (isEnabled("captions", rules.captions.enabled)) {
    const captions = classified.filter((p) => p.role === "caption");
    if (captions.length > 0) {
      applyCaptionsFormatting(pkg.documentXmlDoc, captions, rules, appliedCorrections);
    }
  }

  // 5b. Title Page Formatting (only using existing title or explicit user-provided metadata)
  if (isEnabled("titlePage", true)) {
    const titleCount = applyTitlePageFormatting(
      pkg.documentXmlDoc,
      classified,
      rules,
      userTitleMeta
    );
    if (titleCount > 0) {
      appliedCorrections.push({
        id: "applied-title-page",
        category: "Title Page",
        description: "Formatted title page layout using verified user/document fields",
        before: "Original title layout",
        after: "Centered university title page format",
        count: titleCount,
      });
    }
  }

  // 6. Visible Word PAGE Fields & Section Pagination Transitions
  if (isEnabled("pageNumbering", rules.pageNumbering.enabled)) {
    const { sectionsUpdated } = await applyVisiblePageNumbering(pkg, rules);
    appliedCorrections.push({
      id: "applied-page-numbering",
      category: "Page Numbering",
      description: `Added Word PAGE field footers (${rules.pageNumbering.position}) and section numbering (${rules.pageNumbering.preliminaryFormat} -> ${rules.pageNumbering.mainBodyFormat})`,
      before: "Original headers/footers",
      after: `Footer PAGE fields across ${sectionsUpdated} section(s)`,
      count: sectionsUpdated,
    });
  }

  if (pkg.stats.hasTocField || pkg.stats.hasListOfFiguresField || pkg.stats.hasListOfTablesField) {
    warnings.push(
      "Dynamic Word fields (Table of Contents / List of Figures / List of Tables) are preserved, not pre-populated. Open the downloaded .docx in Microsoft Word and press Ctrl+A then F9 (or right-click -> Update Field) to populate page numbers."
    );
  }

  return {
    appliedCorrections,
    warnings,
    preservedNotes,
  };
}

function applyPageSetup(
  doc: Document,
  rules: FormattingRuleSet,
  applySize: boolean,
  applyMargins: boolean,
  corrections: AppliedCorrection[]
): void {
  const sectPrs = getDescendantsByTagName(doc, "sectPr");
  if (sectPrs.length === 0) return;

  const targetDims =
    rules.page.size === "custom"
      ? {
          width: rules.page.customWidthInches || 8.27,
          height: rules.page.customHeightInches || 11.69,
        }
      : PAGE_DIMENSIONS_INCHES[rules.page.size];

  const widthInches =
    rules.page.orientation === "landscape" ? targetDims.height : targetDims.width;
  const heightInches =
    rules.page.orientation === "landscape" ? targetDims.width : targetDims.height;

  sectPrs.forEach((sectPr, idx) => {
    if (applySize) {
      const existingPgSz = getFirstChildByTagName(sectPr, "pgSz");
      const existingOrient = existingPgSz ? getWAttr(existingPgSz, "orient") : null;
      const existingW = existingPgSz ? parseInt(getWAttr(existingPgSz, "w") || "0", 10) : 0;
      const existingH = existingPgSz ? parseInt(getWAttr(existingPgSz, "h") || "0", 10) : 0;
      const isLandscapeSection =
        existingOrient === "landscape" || (existingW > 0 && existingH > 0 && existingW > existingH);

      const pgSz = getOrCreateWChild(sectPr, doc, "pgSz", SECTPR_CHILD_ORDER);
      if (isLandscapeSection) {
        setWAttr(pgSz, "w", String(inchesToTwips(targetDims.height)));
        setWAttr(pgSz, "h", String(inchesToTwips(targetDims.width)));
        setWAttr(pgSz, "orient", "landscape");
      } else {
        setWAttr(pgSz, "w", String(inchesToTwips(widthInches)));
        setWAttr(pgSz, "h", String(inchesToTwips(heightInches)));
        if (rules.page.orientation === "landscape") {
          setWAttr(pgSz, "orient", "landscape");
        } else {
          removeWAttr(pgSz, "orient");
        }
      }
    }

    if (applyMargins) {
      const pgMar = getOrCreateWChild(sectPr, doc, "pgMar", SECTPR_CHILD_ORDER);
      const m = rules.page.margins;
      // Preserve compliant existing margins when a permitted range is configured
      const readIn = (attr: string): number | null => {
        const raw = getWAttr(pgMar, attr);
        return raw ? parseInt(raw, 10) / 1440 : null;
      };
      const inRange = (val: number | null, customMax?: number) => {
        if (val === null) return false;
        const maxLim = customMax ?? m.maxMarginInches;
        if (m.minMarginInches === undefined && maxLim === undefined) return false;
        const minOk = m.minMarginInches === undefined || val >= m.minMarginInches - 0.04;
        const maxOk = maxLim === undefined || val <= maxLim + 0.04;
        return minOk && maxOk;
      };
      const alreadyCompliant =
        (m.minMarginInches !== undefined || m.maxMarginInches !== undefined) &&
        inRange(readIn("top")) &&
        inRange(readIn("bottom")) &&
        inRange(readIn("left"), m.maxLeftMarginInches) &&
        inRange(readIn("right"));

      if (!alreadyCompliant) {
        // Apply titlePageTopMarginInches (e.g. UMich Rackham 2.0") on the first/title section
        const topToApply =
          idx === 0 && m.titlePageTopMarginInches !== undefined
            ? m.titlePageTopMarginInches
            : m.topInches;
        setWAttr(pgMar, "top", String(inchesToTwips(topToApply)));
        setWAttr(pgMar, "bottom", String(inchesToTwips(m.bottomInches)));
        setWAttr(pgMar, "left", String(inchesToTwips(m.leftInches)));
        setWAttr(pgMar, "right", String(inchesToTwips(m.rightInches)));
        setWAttr(pgMar, "gutter", String(inchesToTwips(m.gutterInches)));
        setWAttr(pgMar, "footer", String(inchesToTwips(m.footerInches ?? 0.5)));
      }
    }
  });

  if (applySize) {
    corrections.push({
      id: "applied-page-size",
      category: "Page Setup",
      description: `Standardized page dimensions to ${rules.page.size} (${rules.page.orientation})`,
      before: "Original section dimensions",
      after: `${widthInches}" × ${heightInches}" (${rules.page.orientation})`,
      count: sectPrs.length,
    });
  }

  if (applyMargins) {
    const m = rules.page.margins;
    corrections.push({
      id: "applied-page-margins",
      category: "Page Setup",
      description: "Standardized page margins and gutter across all sections",
      before: "Original section margins",
      after: `T:${m.topInches}" B:${m.bottomInches}" L:${m.leftInches}" R:${m.rightInches}" G:${m.gutterInches}"`,
      count: sectPrs.length,
    });
  }
}

function applyBodyFormatting(
  doc: Document,
  stylesDoc: Document | null,
  bodyParagraphs: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  isEnabled: (key: string, defaultFlag: boolean) => boolean,
  corrections: AppliedCorrection[]
): void {
  const applyFont = isEnabled("body.fontFamily", true);
  const applySize = isEnabled("body.fontSizePt", true);
  const applyLine = isEnabled("body.lineSpacing", true);
  const applySpacing = isEnabled("body.spacing", !rules.body.preserveParagraphSpacing);
  const applyAlign = isEnabled("body.alignment", true);
  const applyIndent = isEnabled("body.firstLineIndentInches", !rules.body.preserveFirstLineIndent);

  // Update Normal style in styles.xml if present
  if (stylesDoc) {
    const normalStyle = findStyleElement(stylesDoc, "Normal");
    if (normalStyle) {
      const pPr = getOrCreateWChild(normalStyle, stylesDoc, "pPr");
      const rPr = getOrCreateWChild(normalStyle, stylesDoc, "rPr");
      if (applyFont) setRunFont(rPr, stylesDoc, rules.body.fontFamily);
      if (applySize) setRunSize(rPr, stylesDoc, rules.body.fontSizePt);
      setRunColor(rPr, stylesDoc, rules.body.colorHex);
      if (applyLine || applySpacing) {
        setParagraphSpacing(
          pPr,
          stylesDoc,
          applyLine ? rules.body.lineSpacing : undefined,
          applySpacing ? rules.body.spaceBeforePt : undefined,
          applySpacing ? rules.body.spaceAfterPt : undefined
        );
      }
      if (applyAlign) setParagraphAlignment(pPr, stylesDoc, rules.body.alignment);
      if (applyIndent) setParagraphFirstLineIndent(pPr, stylesDoc, rules.body.firstLineIndentInches);
    }
  }

  const allowedFonts = (
    rules.body.allowedFontFamilies && rules.body.allowedFontFamilies.length > 0
      ? rules.body.allowedFontFamilies
      : [rules.body.fontFamily]
  ).map((f) => f.toLowerCase());
  const minPt = rules.body.minFontSizePt ?? rules.body.fontSizePt;
  const maxPt = rules.body.noMaxFontSize
    ? Infinity
    : (rules.body.maxFontSizePt ?? rules.body.fontSizePt);
  const hasLineRange =
    rules.body.minLineSpacing !== undefined || rules.body.maxLineSpacing !== undefined;
  const minLine = rules.body.minLineSpacing ?? 0;
  const maxLine = rules.body.maxLineSpacing ?? Infinity;
  const allowedLines =
    rules.body.allowedLineSpacings && rules.body.allowedLineSpacings.length > 0
      ? rules.body.allowedLineSpacings
      : [rules.body.lineSpacing];
  const allowedAligns =
    rules.body.allowedAlignments && rules.body.allowedAlignments.length > 0
      ? rules.body.allowedAlignments
      : [rules.body.alignment];

  for (const cp of bodyParagraphs) {
    const pPr = getOrCreateWChild(cp.element, doc, "pPr");
    const fontCompliant =
      Boolean(rules.body.allowAnyFontFamily) ||
      allowedFonts.includes((cp.resolved.run.fontFamily || "").toLowerCase());
    const sizeCompliant =
      cp.resolved.run.fontSizePt !== undefined &&
      cp.resolved.run.fontSizePt >= minPt - 0.25 &&
      cp.resolved.run.fontSizePt <= maxPt + 0.25;
    const lineCompliant =
      cp.resolved.lineSpacing !== undefined &&
      (hasLineRange
        ? cp.resolved.lineSpacing >= minLine - 0.05 && cp.resolved.lineSpacing <= maxLine + 0.05
        : allowedLines.some((al) => Math.abs(cp.resolved.lineSpacing! - al) <= 0.05));
    const alignCompliant = allowedAligns.includes(cp.resolved.alignment || "left");

    const needLineChange = applyLine && !lineCompliant;
    if (needLineChange || applySpacing) {
      setParagraphSpacing(
        pPr,
        doc,
        needLineChange ? rules.body.lineSpacing : undefined,
        applySpacing ? rules.body.spaceBeforePt : undefined,
        applySpacing ? rules.body.spaceAfterPt : undefined
      );
    }
    if (applyAlign && !alignCompliant) {
      setParagraphAlignment(pPr, doc, rules.body.alignment);
    }
    if (applyIndent && !cp.hasNumPr) {
      setParagraphFirstLineIndent(pPr, doc, rules.body.firstLineIndentInches);
    }

    const needFontChange = applyFont && !fontCompliant;
    const needSizeChange = applySize && !sizeCompliant;
    if (needFontChange || needSizeChange) {
      const pRPr = getOrCreateWChild(pPr, doc, "rPr", PPR_CHILD_ORDER);
      if (needFontChange) setRunFont(pRPr, doc, rules.body.fontFamily);
      if (needSizeChange) setRunSize(pRPr, doc, rules.body.fontSizePt);

      const runs = getChildElementsByTagName(cp.element, "r");
      for (const r of runs) {
        // Preserve drawings, footnote/endnote references, and field codes untouched
        if (
          getFirstChildByTagName(r, "drawing") ||
          getFirstChildByTagName(r, "pict") ||
          getFirstChildByTagName(r, "footnoteReference") ||
          getFirstChildByTagName(r, "endnoteReference") ||
          getFirstChildByTagName(r, "fldChar") ||
          getFirstChildByTagName(r, "instrText")
        ) {
          continue;
        }
        const rPr = getOrCreateWChild(r, doc, "rPr");
        if (needFontChange) setRunFont(rPr, doc, rules.body.fontFamily);
        if (needSizeChange) setRunSize(rPr, doc, rules.body.fontSizePt);
      }
    }
  }

  if (bodyParagraphs.length > 0) {
    if (applyFont) {
      corrections.push({
        id: "applied-body-font",
        category: "Body Text",
        description: `Applied ${rules.body.fontFamily} font to body paragraphs`,
        before: "Mixed / original fonts",
        after: rules.body.fontFamily,
        count: bodyParagraphs.length,
      });
    }
    if (applySize) {
      corrections.push({
        id: "applied-body-size",
        category: "Body Text",
        description: `Standardized body text size to ${rules.body.fontSizePt} pt`,
        before: "Original sizes",
        after: `${rules.body.fontSizePt} pt`,
        count: bodyParagraphs.length,
      });
    }
    if (applyLine) {
      corrections.push({
        id: "applied-body-line-spacing",
        category: "Body Text",
        description: `Set body line spacing to ${rules.body.lineSpacing}x`,
        before: "Original line spacing",
        after: `${rules.body.lineSpacing}x`,
        count: bodyParagraphs.length,
      });
    }
    if (applySpacing) {
      corrections.push({
        id: "applied-body-spacing",
        category: "Body Text",
        description: "Standardized paragraph before/after spacing",
        before: "Original paragraph spacing",
        after: `${rules.body.spaceBeforePt} pt before / ${rules.body.spaceAfterPt} pt after`,
        count: bodyParagraphs.length,
      });
    }
    if (applyAlign) {
      corrections.push({
        id: "applied-body-alignment",
        category: "Body Text",
        description: `Set body paragraph alignment to ${rules.body.alignment}`,
        before: "Original alignment",
        after: rules.body.alignment,
        count: bodyParagraphs.length,
      });
    }
  }
}

function applyHeadingFormatting(
  doc: Document,
  stylesDoc: Document | null,
  headings: ClassifiedParagraph[],
  styleId: string,
  label: string,
  rule: HeadingStyleRule,
  enabled: boolean,
  corrections: AppliedCorrection[],
  chapterTopExtraPt = 0
): void {
  if (!enabled || rule.preserveExistingStyle) return;

  const effectiveSpaceBeforePt =
    styleId === "Heading1" && rule.pageBreakBefore && chapterTopExtraPt > 0
      ? Math.max(rule.spaceBeforePt, chapterTopExtraPt)
      : rule.spaceBeforePt;

  if (stylesDoc) {
    const styleEl = findStyleElement(stylesDoc, styleId);
    if (styleEl) {
      const pPr = getOrCreateWChild(styleEl, stylesDoc, "pPr", PPR_CHILD_ORDER);
      const rPr = getOrCreateWChild(styleEl, stylesDoc, "rPr", RPR_CHILD_ORDER);
      setRunFont(rPr, stylesDoc, rule.fontFamily);
      setRunSize(rPr, stylesDoc, rule.fontSizePt);
      setRunBold(rPr, stylesDoc, rule.bold);
      setRunItalic(rPr, stylesDoc, rule.italic);
      if (rule.uppercase) setRunCaps(rPr, stylesDoc, true);
      setParagraphSpacing(pPr, stylesDoc, undefined, effectiveSpaceBeforePt, rule.spaceAfterPt);
      setParagraphAlignment(pPr, stylesDoc, rule.alignment);
      if (rule.keepNext) getOrCreateWChild(pPr, stylesDoc, "keepNext", PPR_CHILD_ORDER);
      if (rule.pageBreakBefore) getOrCreateWChild(pPr, stylesDoc, "pageBreakBefore", PPR_CHILD_ORDER);
    }
  }

  for (const cp of headings) {
    const pPr = getOrCreateWChild(cp.element, doc, "pPr", PPR_CHILD_ORDER);
    setParagraphSpacing(pPr, doc, undefined, effectiveSpaceBeforePt, rule.spaceAfterPt);
    setParagraphAlignment(pPr, doc, rule.alignment);
    if (rule.keepNext) getOrCreateWChild(pPr, doc, "keepNext", PPR_CHILD_ORDER);
    if (rule.pageBreakBefore) getOrCreateWChild(pPr, doc, "pageBreakBefore", PPR_CHILD_ORDER);

    const pRPr = getOrCreateWChild(pPr, doc, "rPr", PPR_CHILD_ORDER);
    setRunFont(pRPr, doc, rule.fontFamily);
    setRunSize(pRPr, doc, rule.fontSizePt);
    setRunBold(pRPr, doc, rule.bold);
    setRunItalic(pRPr, doc, rule.italic);
    if (rule.uppercase) setRunCaps(pRPr, doc, true);

    const runs = getChildElementsByTagName(cp.element, "r");
    for (const r of runs) {
      const rPr = getOrCreateWChild(r, doc, "rPr", RPR_CHILD_ORDER);
      setRunFont(rPr, doc, rule.fontFamily);
      setRunSize(rPr, doc, rule.fontSizePt);
      setRunBold(rPr, doc, rule.bold);
      setRunItalic(rPr, doc, rule.italic);
      if (rule.uppercase) setRunCaps(rPr, doc, true);
    }
  }

  if (headings.length > 0) {
    corrections.push({
      id: `applied-${styleId.toLowerCase()}`,
      category: "Headings",
      description: `Formatted ${label} headings${rule.uppercase ? " (ALL CAPS)" : ""}${
        effectiveSpaceBeforePt > rule.spaceBeforePt
          ? ` (${effectiveSpaceBeforePt} pt chapter-opening top spacing)`
          : ""
      }`,
      before: "Original heading formatting",
      after: `${rule.fontFamily}, ${rule.fontSizePt} pt${rule.bold ? ", Bold" : ""}${
        rule.uppercase ? ", ALL CAPS" : ""
      }`,
      count: headings.length,
    });
  }
}

function applyReferencesFormatting(
  doc: Document,
  refs: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  corrections: AppliedCorrection[]
): void {
  for (const cp of refs) {
    const pPr = getOrCreateWChild(cp.element, doc, "pPr");
    const ind = getOrCreateWChild(pPr, doc, "ind");
    const twips = inchesToTwips(rules.references.hangingIndentInches);
    setWAttr(ind, "left", String(twips));
    setWAttr(ind, "hanging", String(twips));
    removeWAttr(ind, "firstLine");

    setParagraphSpacing(
      pPr,
      doc,
      rules.references.lineSpacing,
      0,
      rules.references.spaceAfterPt
    );
  }

  corrections.push({
    id: "applied-references",
    category: "References",
    description: "Applied hanging indentation and reference spacing",
    before: "Original reference indentation",
    after: `${rules.references.hangingIndentInches}" hanging indent, ${rules.references.lineSpacing}x spacing`,
    count: refs.length,
  });
}

function applyCaptionsFormatting(
  doc: Document,
  captions: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  corrections: AppliedCorrection[]
): void {
  for (const cp of captions) {
    const pPr = getOrCreateWChild(cp.element, doc, "pPr");
    setParagraphAlignment(pPr, doc, rules.captions.alignment);
    const runs = getChildElementsByTagName(cp.element, "r");
    for (const r of runs) {
      const rPr = getOrCreateWChild(r, doc, "rPr");
      setRunFont(rPr, doc, rules.captions.fontFamily);
      setRunSize(rPr, doc, rules.captions.fontSizePt);
      setRunItalic(rPr, doc, rules.captions.italic);
    }
  }

  corrections.push({
    id: "applied-captions",
    category: "Captions",
    description: "Formatted figure and table captions",
    before: "Original caption styling",
    after: `${rules.captions.fontFamily}, ${rules.captions.fontSizePt} pt${rules.captions.italic ? ", Italic" : ""}`,
    count: captions.length,
  });
}

function applyAbstractFormatting(
  doc: Document,
  abstractParagraphs: ClassifiedParagraph[],
  abstractRule: NonNullable<FormattingRuleSet["abstract"]>,
  corrections: AppliedCorrection[]
): void {
  for (const cp of abstractParagraphs) {
    const pPr = getOrCreateWChild(cp.element, doc, "pPr", PPR_CHILD_ORDER);
    setParagraphSpacing(pPr, doc, abstractRule.lineSpacing, 0, 6);
    setParagraphAlignment(pPr, doc, abstractRule.alignment);
    const runs = getChildElementsByTagName(cp.element, "r");
    for (const r of runs) {
      const rPr = getOrCreateWChild(r, doc, "rPr", RPR_CHILD_ORDER);
      setRunFont(rPr, doc, abstractRule.fontFamily);
      setRunSize(rPr, doc, abstractRule.fontSizePt);
    }
  }

  corrections.push({
    id: "applied-abstract",
    category: "Abstract",
    description: `Formatted Abstract (${abstractRule.lineSpacing}x line spacing)`,
    before: "Original abstract formatting",
    after: `${abstractRule.fontFamily}, ${abstractRule.fontSizePt} pt, ${abstractRule.lineSpacing}x`,
    count: abstractParagraphs.length,
  });
}

function findStyleElement(stylesDoc: Document, styleId: string): Element | null {
  const styles = getDescendantsByTagName(stylesDoc, "style");
  for (const s of styles) {
    if (getWAttr(s, "styleId") === styleId) {
      return s;
    }
  }
  return null;
}

function setRunFont(rPr: Element, doc: Document, fontFamily: string): void {
  const rFonts = getOrCreateWChild(rPr, doc, "rFonts", RPR_CHILD_ORDER);
  setWAttr(rFonts, "ascii", fontFamily);
  setWAttr(rFonts, "hAnsi", fontFamily);
  setWAttr(rFonts, "cs", fontFamily);
  removeWAttr(rFonts, "asciiTheme");
  removeWAttr(rFonts, "hAnsiTheme");
}

function setRunSize(rPr: Element, doc: Document, fontSizePt: number): void {
  const halfPts = String(ptToHalfPoints(fontSizePt));
  const sz = getOrCreateWChild(rPr, doc, "sz", RPR_CHILD_ORDER);
  setWAttr(sz, "val", halfPts);
  const szCs = getOrCreateWChild(rPr, doc, "szCs", RPR_CHILD_ORDER);
  setWAttr(szCs, "val", halfPts);
}

function setRunBold(rPr: Element, doc: Document, bold: boolean): void {
  const b = getOrCreateWChild(rPr, doc, "b", RPR_CHILD_ORDER);
  setWAttr(b, "val", bold ? "1" : "0");
}

function setRunItalic(rPr: Element, doc: Document, italic: boolean): void {
  const i = getOrCreateWChild(rPr, doc, "i", RPR_CHILD_ORDER);
  setWAttr(i, "val", italic ? "1" : "0");
}

function setRunCaps(rPr: Element, doc: Document, caps: boolean): void {
  const c = getOrCreateWChild(rPr, doc, "caps", RPR_CHILD_ORDER);
  setWAttr(c, "val", caps ? "1" : "0");
}

function setRunColor(rPr: Element, doc: Document, colorHex: string): void {
  const color = getOrCreateWChild(rPr, doc, "color", RPR_CHILD_ORDER);
  setWAttr(color, "val", colorHex.toUpperCase());
}

function setParagraphAlignment(pPr: Element, doc: Document, alignment: Alignment): void {
  const jc = getOrCreateWChild(pPr, doc, "jc", PPR_CHILD_ORDER);
  setWAttr(jc, "val", alignment === "justify" ? "both" : alignment);
}

function setParagraphSpacing(
  pPr: Element,
  doc: Document,
  lineSpacing?: number,
  spaceBeforePt?: number,
  spaceAfterPt?: number
): void {
  const spacing = getOrCreateWChild(pPr, doc, "spacing", PPR_CHILD_ORDER);
  if (lineSpacing !== undefined) {
    setWAttr(spacing, "line", String(lineSpacingToWLine(lineSpacing)));
    setWAttr(spacing, "lineRule", "auto");
  }
  if (spaceBeforePt !== undefined) {
    setWAttr(spacing, "before", String(ptToTwips(spaceBeforePt)));
  }
  if (spaceAfterPt !== undefined) {
    setWAttr(spacing, "after", String(ptToTwips(spaceAfterPt)));
  }
}

function setParagraphFirstLineIndent(
  pPr: Element,
  doc: Document,
  firstLineIndentInches: number
): void {
  const ind = getOrCreateWChild(pPr, doc, "ind", PPR_CHILD_ORDER);
  setWAttr(ind, "firstLine", String(inchesToTwips(firstLineIndentInches)));
  removeWAttr(ind, "hanging");
}
