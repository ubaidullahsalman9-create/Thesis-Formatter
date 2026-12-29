import {
  getDescendantsByTagName,
  getFirstChildByTagName,
  getWAttr,
  twipsToInches,
} from "./xml";
import {
  PAGE_DIMENSIONS_INCHES,
  type FormattingRuleSet,
  type HeadingStyleRule,
  type UniversityPreset,
  type UserTitlePageMetadata,
} from "./schema";
import type { LoadedDocxPackage } from "./docx-package";
import { StyleResolver } from "./style-resolver";
import {
  classifyDocumentStructure,
  type AcademicSectionKind,
  type ClassifiedParagraph,
  type ParagraphRole,
} from "./structure-detector";
import { detectMissingTitlePageFields } from "./title-page";

export type CheckStatus =
  | "passed"
  | "needs_correction"
  | "requires_manual_review"
  | "unsupported";

export type IssueCategory =
  | "page"
  | "body"
  | "headings"
  | "references"
  | "captions"
  | "pageNumbering";

export interface FormattingIssue {
  id: string;
  ruleKey: string;
  category: IssueCategory;
  status: CheckStatus;
  title: string;
  description: string;
  expected: string;
  actual: string;
  location: string;
  proposedCorrection?: string;
  affectedCount: number;
  sampleSnippets?: string[];
}

export interface AnalysisSummary {
  totalChecks: number;
  passedCount: number;
  needsCorrectionCount: number;
  manualReviewCount: number;
  unsupportedCount: number;
  /** Percentage of automated checks (passed + needs_correction) that passed, or null if 0 automated checks */
  automatedPassRatePercent: number | null;
  methodologyNote: string;
}

export interface DocumentAnalysisReport {
  documentName: string;
  ruleSetName: string;
  analyzedAtIso: string;
  universityMeta?: {
    universityName: string;
    degreeProgram?: string;
    department?: string;
    officialSource: string;
    officialSourceUrl?: string;
    guidelineVersion: string;
    verifiedAt?: string;
  };
  issues: FormattingIssue[];
  summary: AnalysisSummary;
  paragraphCountsByRole: Record<string, number>;
  detectedSections: Record<AcademicSectionKind, boolean>;
  sectionHeadings: Array<{ index: number; text: string; role: ParagraphRole }>;
}

const TOLERANCE_INCHES = 0.04;
const TOLERANCE_PT = 0.25;
const TOLERANCE_LINE_SPACING = 0.05;

export function analyzeDocxAgainstRules(
  pkg: LoadedDocxPackage,
  rules: FormattingRuleSet,
  options?: {
    preset?: UniversityPreset;
    manualOverrides?: Record<number, ParagraphRole>;
    userTitleMeta?: Partial<UserTitlePageMetadata>;
  }
): DocumentAnalysisReport {
  const styleResolver = new StyleResolver(pkg.stylesXmlDoc);
  const structure = classifyDocumentStructure(
    pkg.documentXmlDoc,
    styleResolver,
    options?.manualOverrides
  );
  const classified = structure.paragraphs;
  const issues: FormattingIssue[] = [];

  const roleCounts: Record<string, number> = {};
  for (const p of classified) {
    roleCounts[p.role] = (roleCounts[p.role] || 0) + 1;
  }

  // 1. Page Setup & Margins across sections
  if (rules.page.enabled) {
    analyzePageSetup(pkg.documentXmlDoc, rules, issues);
  }

  // 2. Body Text Formatting
  if (rules.body.enabled) {
    const bodyParagraphs = classified.filter((p) => p.role === "body");
    analyzeBodyParagraphs(bodyParagraphs, rules, issues);
  }

  // 2b. Abstract Formatting
  if (rules.abstract?.enabled) {
    const abstractParagraphs = classified.filter((p) => p.role === "abstract");
    if (abstractParagraphs.length > 0) {
      const lineMismatches = abstractParagraphs.filter(
        (p) =>
          p.resolved.lineSpacing === undefined ||
          Math.abs(p.resolved.lineSpacing - rules.abstract!.lineSpacing) >
            TOLERANCE_LINE_SPACING
      );
      issues.push({
        id: "abstract-line-spacing",
        ruleKey: "abstract",
        category: "body",
        status: lineMismatches.length > 0 ? "needs_correction" : "passed",
        title: "Abstract line spacing",
        description:
          lineMismatches.length > 0
            ? `${lineMismatches.length} abstract paragraph(s) do not match ${rules.abstract.lineSpacing}x spacing.`
            : `All ${abstractParagraphs.length} abstract paragraph(s) match ${rules.abstract.lineSpacing}x spacing.`,
        expected: `${rules.abstract.lineSpacing}x`,
        actual:
          lineMismatches.length > 0
            ? `${lineMismatches[0].resolved.lineSpacing ?? "Default"}x`
            : `${rules.abstract.lineSpacing}x`,
        location: `Abstract (${abstractParagraphs.length} paragraphs)`,
        proposedCorrection:
          lineMismatches.length > 0
            ? `Set abstract line spacing to ${rules.abstract.lineSpacing}x.`
            : undefined,
        affectedCount: lineMismatches.length,
      });
    }
  }

  // 3. Heading Hierarchy (H1, H2, H3)
  analyzeHeadingGroup("h1", "heading1", "Heading 1", classified, rules.headings.h1, issues);
  analyzeHeadingGroup("h2", "heading2", "Heading 2", classified, rules.headings.h2, issues);
  analyzeHeadingGroup("h3", "heading3", "Heading 3", classified, rules.headings.h3, issues);

  // 4. References
  if (rules.references.enabled) {
    const refParagraphs = classified.filter((p) => p.role === "reference");
    analyzeReferences(refParagraphs, rules, issues);
  }

  // 5. Captions
  if (rules.captions.enabled) {
    const captionParagraphs = classified.filter((p) => p.role === "caption");
    analyzeCaptions(captionParagraphs, rules, issues);
  }

  // 6. Preliminary Pages Compliance Checks (check-only / manual review)
  if (rules.preliminaryPages) {
    const prelimChecks: Array<[boolean, AcademicSectionKind, string]> = [
      [rules.preliminaryPages.requireTitlePage, "title_page", "Title Page"],
      [rules.preliminaryPages.requireCommitteePage, "committee_page", "Committee Page"],
      [rules.preliminaryPages.requireDeclaration, "declaration", "Author's Declaration"],
      [rules.preliminaryPages.requireCertificate, "certificate", "Certificate of Approval"],
      [rules.preliminaryPages.requireAcknowledgements, "acknowledgements", "Acknowledgements"],
      [rules.preliminaryPages.requireAbstract, "abstract", "Abstract"],
      [rules.preliminaryPages.requireTableOfContents, "table_of_contents", "Table of Contents"],
      [rules.preliminaryPages.requireListOfFigures, "list_of_figures", "List of Figures"],
      [rules.preliminaryPages.requireListOfTables, "list_of_tables", "List of Tables"],
      [rules.preliminaryPages.requireVita, "vita", "Vita"],
    ];

    for (const [required, key, label] of prelimChecks) {
      if (!required) continue;
      const found = structure.detectedSections[key];
      issues.push({
        id: `prelim-${key}`,
        ruleKey: `preliminaryPages.${key}`,
        category: "headings",
        status: found ? "passed" : "requires_manual_review",
        title: `Preliminary section: ${label}`,
        description: found
          ? `${label} section marker detected in document.`
          : `${label} marker was not automatically detected. Verify manually or add it in Word (ThesisAlign never fabricates declarations or front matter).`,
        expected: `${label} present`,
        actual: found ? "Detected" : "Not detected",
        location: "Preliminary Pages",
        affectedCount: found ? 0 : 1,
      });
    }

    // Penn State / Committee Page quality checks (never fabricate or silently alter)
    if (rules.preliminaryPages.requireCommitteePage && structure.detectedSections.committee_page) {
      const prelimTexts = classified
        .slice(0, 60)
        .filter((p) => p.role === "preliminary" || p.role === "body")
        .map((p) => p.text);
      const hasProhibitedTitle = prelimTexts.some((t) => /\b(Dr\.|Ph\.?D\.?)\b/.test(t));
      const hasSignatureLine = prelimTexts.some((t) => /_{4,}/.test(t));
      if (hasProhibitedTitle || hasSignatureLine) {
        issues.push({
          id: "committee-page-review",
          ruleKey: "preliminaryPages.committee_page",
          category: "headings",
          status: "requires_manual_review",
          title: "Committee page formatting review",
          description: [
            hasProhibitedTitle
              ? 'Detected "Dr." or "Ph.D." title on preliminary pages — Penn State prohibits "Dr." and "Ph.D." on the Committee Page.'
              : null,
            hasSignatureLine
              ? "Detected signature line underscores — Penn State electronic submissions must not include signatures on the Committee Page."
              : null,
          ]
            .filter(Boolean)
            .join(" "),
          expected: "Committee names with professorial titles only; no signatures",
          actual: "Requires manual review",
          location: "Committee Page (page ii)",
          affectedCount: 1,
        });
      }
    }

    // Vita placement & numbering reminder when Vita is present or required
    if (structure.detectedSections.vita) {
      const vitaIdx = classified.findIndex((p) =>
        /^(vita|curriculum vitae)$/i.test(p.text.trim())
      );
      const lastMainIdx = classified.reduce(
        (acc, p) =>
          p.role === "heading1" && !/^(vita|curriculum vitae)$/i.test(p.text.trim())
            ? Math.max(acc, p.index)
            : acc,
        -1
      );
      const isLast = vitaIdx > lastMainIdx;
      issues.push({
        id: "vita-placement-numbering",
        ruleKey: "preliminaryPages.vita",
        category: "pageNumbering",
        status: isLast ? "requires_manual_review" : "needs_correction",
        title: "Vita placement, length & unnumbered check",
        description: isLast
          ? "Vita detected at the end of the manuscript. Verify in Microsoft Word that it is maximum 1 page, has no page number, and is excluded from the Table of Contents."
          : "Vita appears before later chapter/section headings. Penn State requires the Vita to be the final unnumbered page of a doctoral dissertation.",
        expected: "Final page, unnumbered, max 1 page, excluded from TOC",
        actual: isLast ? "Placed at end (verify unnumbered in Word)" : "Not at end of document",
        location: "Back Matter (Vita)",
        affectedCount: isLast ? 0 : 1,
      });
    }
  }

  // 6b. Title Page Missing Information Audit (asks user, never fabricates)
  if (rules.preliminaryPages?.requireTitlePage) {
    const titleAudit = detectMissingTitlePageFields(classified, options?.userTitleMeta);
    if (titleAudit.missingFields.length > 0) {
      issues.push({
        id: "title-page-missing-info",
        ruleKey: "titlePage",
        category: "headings",
        status: "requires_manual_review",
        title: "Missing title-page details detected",
        description: `Missing or unconfirmed title-page fields: ${titleAudit.missingFields.join(", ")}. Enter these details in the Title Page Details panel if you want ThesisAlign to generate a formatted title block.`,
        expected: "Complete university title page metadata",
        actual: `Missing: ${titleAudit.missingFields.join(", ")}`,
        location: "Title Page",
        affectedCount: titleAudit.missingFields.length,
      });
    } else {
      issues.push({
        id: "title-page-complete",
        ruleKey: "titlePage",
        category: "headings",
        status: "passed",
        title: "Title-page required details",
        description: "Title-page details are present in the document or user metadata.",
        expected: "Title, author, university, degree, department, date",
        actual: "Present",
        location: "Title Page",
        affectedCount: 0,
      });
    }
  }

  // 7. Page Numbering (visible footer PAGE fields + section pgNumType) & Dynamic Fields
  if (rules.pageNumbering.enabled) {
    const sectPrs = getDescendantsByTagName(pkg.documentXmlDoc, "sectPr");
    const hasAllFooterRefs = sectPrs.every(
      (s) =>
        getFirstChildByTagName(s, "footerReference") !== null ||
        (rules.pageNumbering.position === "header-right" &&
          getFirstChildByTagName(s, "headerReference") !== null)
    );
    const hasExistingHeaderRefs =
      rules.pageNumbering.position !== "header-right" &&
      sectPrs.some((s) => getFirstChildByTagName(s, "headerReference") !== null);
    if (hasExistingHeaderRefs) {
      issues.push({
        id: "running-header-check",
        ruleKey: "pageNumbering.headers",
        category: "pageNumbering",
        status: "requires_manual_review",
        title: "Existing document headers detected",
        description:
          "Existing Word headers are preserved. If your university prohibits running headers (such as Penn State), remove any running header text manually in Microsoft Word.",
        expected: "No disallowed running headers",
        actual: "headerReference present in section properties",
        location: "Document Headers",
        affectedCount: 1,
      });
    }
    const formats = sectPrs.map((s) => {
      const pnt = getFirstChildByTagName(s, "pgNumType");
      return pnt ? getWAttr(pnt, "fmt") || "decimal" : "inherited";
    });
    issues.push({
      id: "page-numbering-fields",
      ruleKey: "pageNumbering",
      category: "pageNumbering",
      status: hasAllFooterRefs ? "passed" : "needs_correction",
      title: "Visible Word PAGE field footers & section numbering",
      description: hasAllFooterRefs
        ? `Footer PAGE fields and section numbering (${formats.join(" -> ")}) are configured across ${sectPrs.length} section(s).`
        : `Missing Word footer PAGE field references on ${sectPrs.length} section(s). Apply formatting to install footer PAGE fields and ${rules.pageNumbering.preliminaryFormat} -> ${rules.pageNumbering.mainBodyFormat} transitions.`,
      expected: `Footer PAGE field (${rules.pageNumbering.position}), Prelim: ${rules.pageNumbering.preliminaryFormat}, Body: ${rules.pageNumbering.mainBodyFormat}`,
      actual: hasAllFooterRefs
        ? `Configured (${formats.join(" -> ")})`
        : `No footerReference (${formats.join(", ")})`,
      location: `Document sections (${sectPrs.length})`,
      proposedCorrection: hasAllFooterRefs
        ? undefined
        : "Install Word footer PAGE fields, relationships, w:titlePg, and w:pgNumType.",
      affectedCount: hasAllFooterRefs ? 0 : sectPrs.length,
    });
  }

  if (
    pkg.stats.hasTocField ||
    pkg.stats.hasListOfFiguresField ||
    pkg.stats.hasListOfTablesField
  ) {
    const presentFields = [
      pkg.stats.hasTocField ? "Table of Contents" : null,
      pkg.stats.hasListOfFiguresField ? "List of Figures" : null,
      pkg.stats.hasListOfTablesField ? "List of Tables" : null,
    ].filter(Boolean);
    issues.push({
      id: "toc-field-update",
      ruleKey: "toc",
      category: "headings",
      status: "requires_manual_review",
      title: `${presentFields.join(" / ")} field update required in Word`,
      description:
        "These dynamic Word fields are preserved, not pre-populated by ThesisAlign. Open the downloaded .docx in Microsoft Word and press Ctrl+A then F9 (or right-click -> Update Field) to populate page numbers.",
      expected: "Updated page numbers in Word",
      actual: `${presentFields.join(", ")} field(s) preserved`,
      location: "Preliminary Pages",
      proposedCorrection: "Press Ctrl+A then F9 in Microsoft Word after downloading.",
      affectedCount: presentFields.length,
    });
  }

  // 8. Unsupported University Requirements (explicit transparency)
  if (options?.preset?.unsupportedRequirements?.length) {
    options.preset.unsupportedRequirements.forEach((reqText, idx) => {
      issues.push({
        id: `unsupported-req-${idx}`,
        ruleKey: `unsupported.${idx}`,
        category: "page",
        status: "unsupported",
        title: "Unsupported physical / manual university requirement",
        description: reqText,
        expected: reqText,
        actual: "Cannot be automated in browser DOCX engine",
        location: "Manual / Print Verification",
        affectedCount: 0,
      });
    });
  }

  const passedCount = issues.filter((i) => i.status === "passed").length;
  const needsCorrectionCount = issues.filter((i) => i.status === "needs_correction").length;
  const manualReviewCount = issues.filter((i) => i.status === "requires_manual_review").length;
  const unsupportedCount = issues.filter((i) => i.status === "unsupported").length;
  const automatedTotal = passedCount + needsCorrectionCount;
  const automatedPassRatePercent =
    automatedTotal > 0 ? Math.round((passedCount / automatedTotal) * 100) : null;

  return {
    documentName: pkg.fileName,
    ruleSetName: rules.name,
    analyzedAtIso: new Date().toISOString(),
    universityMeta: options?.preset
      ? {
          universityName: options.preset.universityName,
          degreeProgram: options.preset.degreeProgram,
          department: options.preset.department,
          officialSource: options.preset.officialSource,
          officialSourceUrl: options.preset.officialSourceUrl,
          guidelineVersion: options.preset.guidelineVersion,
          verifiedAt: options.preset.verifiedAt,
        }
      : undefined,
    issues,
    summary: {
      totalChecks: issues.length,
      passedCount,
      needsCorrectionCount,
      manualReviewCount,
      unsupportedCount,
      automatedPassRatePercent,
      methodologyNote:
        "Pass rate is calculated strictly as Passed / (Passed + Needs Correction) across automated checks that ran on present document elements. Manual review and unsupported items are reported separately.",
    },
    paragraphCountsByRole: roleCounts,
    detectedSections: structure.detectedSections,
    sectionHeadings: structure.sectionHeadings,
  };
}

function analyzePageSetup(
  documentXmlDoc: Document,
  rules: FormattingRuleSet,
  issues: FormattingIssue[]
): void {
  const sectPrs = getDescendantsByTagName(documentXmlDoc, "sectPr");
  if (sectPrs.length === 0) {
    issues.push({
      id: "page-no-sectpr",
      ruleKey: "page.size",
      category: "page",
      status: "needs_correction",
      title: "Missing explicit page setup section properties",
      description: "No w:sectPr element was found; explicit page size and margins should be set.",
      expected: `${rules.page.size} (${rules.page.orientation})`,
      actual: "Not specified",
      location: "Document body",
      proposedCorrection: "Add explicit section properties for page size and margins.",
      affectedCount: 1,
    });
    return;
  }

  const targetDims =
    rules.page.size === "custom"
      ? {
          width: rules.page.customWidthInches || 8.27,
          height: rules.page.customHeightInches || 11.69,
        }
      : PAGE_DIMENSIONS_INCHES[rules.page.size];

  const expectedW =
    rules.page.orientation === "landscape" ? targetDims.height : targetDims.width;
  const expectedH =
    rules.page.orientation === "landscape" ? targetDims.width : targetDims.height;

  let pageSizeMismatches = 0;
  let actualPageDesc = "";

  const marginMismatches: string[] = [];
  let actualMarginsDesc = "";

  sectPrs.forEach((sectPr, idx) => {
    const pgSz = getFirstChildByTagName(sectPr, "pgSz");
    const wAttr = pgSz ? getWAttr(pgSz, "w") : null;
    const hAttr = pgSz ? getWAttr(pgSz, "h") : null;
    const actualW = wAttr ? twipsToInches(parseInt(wAttr, 10)) : null;
    const actualH = hAttr ? twipsToInches(parseInt(hAttr, 10)) : null;

    if (
      actualW === null ||
      actualH === null ||
      Math.abs(actualW - expectedW) > TOLERANCE_INCHES ||
      Math.abs(actualH - expectedH) > TOLERANCE_INCHES
    ) {
      pageSizeMismatches++;
      actualPageDesc = actualW && actualH ? `${actualW}" × ${actualH}"` : "Not set";
    } else if (!actualPageDesc) {
      actualPageDesc = `${actualW}" × ${actualH}"`;
    }

    if (rules.page.margins.enabled) {
      const pgMar = getFirstChildByTagName(sectPr, "pgMar");
      const top = pgMar && getWAttr(pgMar, "top") ? twipsToInches(parseInt(getWAttr(pgMar, "top")!, 10)) : null;
      const bottom = pgMar && getWAttr(pgMar, "bottom") ? twipsToInches(parseInt(getWAttr(pgMar, "bottom")!, 10)) : null;
      const left = pgMar && getWAttr(pgMar, "left") ? twipsToInches(parseInt(getWAttr(pgMar, "left")!, 10)) : null;
      const right = pgMar && getWAttr(pgMar, "right") ? twipsToInches(parseInt(getWAttr(pgMar, "right")!, 10)) : null;
      const gutter = pgMar && getWAttr(pgMar, "gutter") ? twipsToInches(parseInt(getWAttr(pgMar, "gutter")!, 10)) : 0;

      const m = rules.page.margins;
      const inRange = (val: number | null, exact: number) => {
        if (val === null) return false;
        if (m.minMarginInches !== undefined || m.maxMarginInches !== undefined) {
          const minOk = m.minMarginInches === undefined || val >= m.minMarginInches - TOLERANCE_INCHES;
          const maxOk = m.maxMarginInches === undefined || val <= m.maxMarginInches + TOLERANCE_INCHES;
          return minOk && maxOk;
        }
        return Math.abs(val - exact) <= TOLERANCE_INCHES;
      };

      const expectedTop =
        idx === 0 && m.titlePageTopMarginInches !== undefined
          ? m.titlePageTopMarginInches
          : m.topInches;

      const mismatch =
        !inRange(top, expectedTop) ||
        !inRange(bottom, m.bottomInches) ||
        !inRange(left, m.leftInches) ||
        !inRange(right, m.rightInches) ||
        gutter === null ||
        Math.abs(gutter - m.gutterInches) > TOLERANCE_INCHES;

      if (mismatch) {
        marginMismatches.push(`Section ${idx + 1}`);
        actualMarginsDesc =
          top !== null
            ? `T:${top}" B:${bottom}" L:${left}" R:${right}" G:${gutter}"`
            : "Not set";
      } else if (!actualMarginsDesc) {
        actualMarginsDesc = `T:${top}" B:${bottom}" L:${left}" R:${right}" G:${gutter}"`;
      }
    }
  });

  issues.push({
    id: "page-dimensions",
    ruleKey: "page.size",
    category: "page",
    status: pageSizeMismatches > 0 ? "needs_correction" : "passed",
    title: "Page dimensions & orientation",
    description:
      pageSizeMismatches > 0
        ? `${pageSizeMismatches} of ${sectPrs.length} section(s) do not match the required page dimensions.`
        : `All ${sectPrs.length} section(s) match the required page dimensions.`,
    expected: `${rules.page.size} (${expectedW}" × ${expectedH}", ${rules.page.orientation})`,
    actual: actualPageDesc,
    location: `Document sections (${sectPrs.length})`,
    proposedCorrection:
      pageSizeMismatches > 0 ? "Update w:pgSz on all sections." : undefined,
    affectedCount: pageSizeMismatches,
  });

  if (rules.page.margins.enabled) {
    const m = rules.page.margins;
    issues.push({
      id: "page-margins",
      ruleKey: "page.margins",
      category: "page",
      status: marginMismatches.length > 0 ? "needs_correction" : "passed",
      title: "Page margins & gutter",
      description:
        marginMismatches.length > 0
          ? `${marginMismatches.length} section(s) have margins differing from requirements.`
          : "All section margins match the required values.",
      expected: `T:${m.topInches}" B:${m.bottomInches}" L:${m.leftInches}" R:${m.rightInches}" G:${m.gutterInches}"`,
      actual: actualMarginsDesc,
      location:
        marginMismatches.length > 0
          ? marginMismatches.join(", ")
          : `All ${sectPrs.length} section(s)`,
      proposedCorrection:
        marginMismatches.length > 0 ? "Update w:pgMar on all sections." : undefined,
      affectedCount: marginMismatches.length,
    });
  }
}

function analyzeBodyParagraphs(
  bodyParagraphs: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  issues: FormattingIssue[]
): void {
  if (bodyParagraphs.length === 0) return;

  const target = rules.body;

  // Font family (supports allowedFontFamilies list)
  const allowedFonts = (target.allowedFontFamilies && target.allowedFontFamilies.length > 0
    ? target.allowedFontFamilies
    : [target.fontFamily]
  ).map((f) => f.toLowerCase());

  const fontMismatches = bodyParagraphs.filter(
    (p) => !allowedFonts.includes((p.resolved.run.fontFamily || "").toLowerCase())
  );
  const expectedFontDesc =
    target.allowedFontFamilies && target.allowedFontFamilies.length > 1
      ? target.allowedFontFamilies.join(" / ")
      : target.fontFamily;
  issues.push({
    id: "body-font-family",
    ruleKey: "body.fontFamily",
    category: "body",
    status: fontMismatches.length > 0 ? "needs_correction" : "passed",
    title: "Body text font family",
    description:
      fontMismatches.length > 0
        ? `${fontMismatches.length} of ${bodyParagraphs.length} body paragraphs use an unapproved font.`
        : `All ${bodyParagraphs.length} body paragraphs use an allowed font (${expectedFontDesc}).`,
    expected: expectedFontDesc,
    actual:
      fontMismatches.length > 0
        ? summarizeValues(fontMismatches.map((p) => p.resolved.run.fontFamily || "Default"))
        : expectedFontDesc,
    location: `${bodyParagraphs.length} body paragraphs`,
    proposedCorrection:
      fontMismatches.length > 0 ? `Set font family to ${target.fontFamily}.` : undefined,
    affectedCount: fontMismatches.length,
    sampleSnippets: fontMismatches.slice(0, 3).map((p) => p.text.slice(0, 80)),
  });

  // Font size (supports minFontSizePt..maxFontSizePt range)
  const minPt = target.minFontSizePt ?? target.fontSizePt;
  const maxPt = target.maxFontSizePt ?? target.fontSizePt;
  const sizeMismatches = bodyParagraphs.filter(
    (p) =>
      p.resolved.run.fontSizePt === undefined ||
      p.resolved.run.fontSizePt < minPt - TOLERANCE_PT ||
      p.resolved.run.fontSizePt > maxPt + TOLERANCE_PT
  );
  const expectedSizeDesc =
    minPt !== maxPt ? `${minPt}–${maxPt} pt` : `${target.fontSizePt} pt`;
  issues.push({
    id: "body-font-size",
    ruleKey: "body.fontSizePt",
    category: "body",
    status: sizeMismatches.length > 0 ? "needs_correction" : "passed",
    title: "Body text font size",
    description:
      sizeMismatches.length > 0
        ? `${sizeMismatches.length} of ${bodyParagraphs.length} body paragraphs are outside ${expectedSizeDesc}.`
        : `All ${bodyParagraphs.length} body paragraphs match ${expectedSizeDesc}.`,
    expected: expectedSizeDesc,
    actual:
      sizeMismatches.length > 0
        ? summarizeValues(
            sizeMismatches.map((p) =>
              p.resolved.run.fontSizePt ? `${p.resolved.run.fontSizePt} pt` : "Default"
            )
          )
        : expectedSizeDesc,
    location: `${bodyParagraphs.length} body paragraphs`,
    proposedCorrection:
      sizeMismatches.length > 0 ? `Set body font size to ${target.fontSizePt} pt.` : undefined,
    affectedCount: sizeMismatches.length,
  });

  // Line spacing (supports allowedLineSpacings list)
  const allowedLines =
    target.allowedLineSpacings && target.allowedLineSpacings.length > 0
      ? target.allowedLineSpacings
      : [target.lineSpacing];
  const lineMismatches = bodyParagraphs.filter(
    (p) =>
      p.resolved.lineSpacing === undefined ||
      !allowedLines.some((al) => Math.abs(p.resolved.lineSpacing! - al) <= TOLERANCE_LINE_SPACING)
  );
  const expectedLineDesc = allowedLines.map((l) => `${l}x`).join(" or ");
  issues.push({
    id: "body-line-spacing",
    ruleKey: "body.lineSpacing",
    category: "body",
    status: lineMismatches.length > 0 ? "needs_correction" : "passed",
    title: "Body text line spacing",
    description:
      lineMismatches.length > 0
        ? `${lineMismatches.length} of ${bodyParagraphs.length} body paragraphs have non-matching line spacing.`
        : `All ${bodyParagraphs.length} body paragraphs use permitted line spacing (${expectedLineDesc}).`,
    expected: expectedLineDesc,
    actual:
      lineMismatches.length > 0
        ? summarizeValues(
            lineMismatches.map((p) =>
              p.resolved.lineSpacing ? `${p.resolved.lineSpacing}x` : "Default"
            )
          )
        : expectedLineDesc,
    location: `${bodyParagraphs.length} body paragraphs`,
    proposedCorrection:
      lineMismatches.length > 0 ? `Set line spacing to ${target.lineSpacing}x.` : undefined,
    affectedCount: lineMismatches.length,
  });

  // Paragraph spacing before/after
  const spacingMismatches = bodyParagraphs.filter(
    (p) =>
      Math.abs((p.resolved.spaceBeforePt ?? 0) - target.spaceBeforePt) > TOLERANCE_PT ||
      Math.abs((p.resolved.spaceAfterPt ?? 0) - target.spaceAfterPt) > TOLERANCE_PT
  );
  issues.push({
    id: "body-paragraph-spacing",
    ruleKey: "body.spacing",
    category: "body",
    status: spacingMismatches.length > 0 ? "needs_correction" : "passed",
    title: "Body paragraph spacing (before/after)",
    description:
      spacingMismatches.length > 0
        ? `${spacingMismatches.length} body paragraphs have non-matching before/after spacing.`
        : "All body paragraphs match the required before/after spacing.",
    expected: `${target.spaceBeforePt} pt before / ${target.spaceAfterPt} pt after`,
    actual:
      spacingMismatches.length > 0
        ? summarizeValues(
            spacingMismatches.map(
              (p) => `${p.resolved.spaceBeforePt ?? 0} pt / ${p.resolved.spaceAfterPt ?? 0} pt`
            )
          )
        : `${target.spaceBeforePt} pt before / ${target.spaceAfterPt} pt after`,
    location: `${bodyParagraphs.length} body paragraphs`,
    proposedCorrection:
      spacingMismatches.length > 0
        ? `Set spacing to ${target.spaceBeforePt} pt before and ${target.spaceAfterPt} pt after.`
        : undefined,
    affectedCount: spacingMismatches.length,
  });

  // Alignment (supports allowedAlignments list)
  const allowedAligns =
    target.allowedAlignments && target.allowedAlignments.length > 0
      ? target.allowedAlignments
      : [target.alignment];
  const alignMismatches = bodyParagraphs.filter(
    (p) => !allowedAligns.includes(p.resolved.alignment || "left")
  );
  const expectedAlignDesc = allowedAligns.join(" or ");
  issues.push({
    id: "body-alignment",
    ruleKey: "body.alignment",
    category: "body",
    status: alignMismatches.length > 0 ? "needs_correction" : "passed",
    title: "Body text alignment",
    description:
      alignMismatches.length > 0
        ? `${alignMismatches.length} body paragraphs do not match permitted alignment (${expectedAlignDesc}).`
        : `All body paragraphs use permitted alignment (${expectedAlignDesc}).`,
    expected: expectedAlignDesc,
    actual:
      alignMismatches.length > 0
        ? summarizeValues(alignMismatches.map((p) => p.resolved.alignment || "left"))
        : expectedAlignDesc,
    location: `${bodyParagraphs.length} body paragraphs`,
    proposedCorrection:
      alignMismatches.length > 0 ? `Set alignment to ${target.alignment}.` : undefined,
    affectedCount: alignMismatches.length,
  });

  // First-line indent
  const indentMismatches = bodyParagraphs.filter(
    (p) =>
      Math.abs((p.resolved.firstLineIndentInches ?? 0) - target.firstLineIndentInches) >
      TOLERANCE_INCHES
  );
  issues.push({
    id: "body-first-line-indent",
    ruleKey: "body.firstLineIndentInches",
    category: "body",
    status: indentMismatches.length > 0 ? "needs_correction" : "passed",
    title: "Body first-line indentation",
    description:
      indentMismatches.length > 0
        ? `${indentMismatches.length} body paragraphs have different first-line indentation.`
        : `All body paragraphs have ${target.firstLineIndentInches}" first-line indent.`,
    expected: `${target.firstLineIndentInches}"`,
    actual:
      indentMismatches.length > 0
        ? summarizeValues(
            indentMismatches.map((p) => `${p.resolved.firstLineIndentInches ?? 0}"`)
          )
        : `${target.firstLineIndentInches}"`,
    location: `${bodyParagraphs.length} body paragraphs`,
    proposedCorrection:
      indentMismatches.length > 0
        ? `Set first-line indent to ${target.firstLineIndentInches}".`
        : undefined,
    affectedCount: indentMismatches.length,
  });
}

function analyzeHeadingGroup(
  key: "h1" | "h2" | "h3",
  role: "heading1" | "heading2" | "heading3",
  label: string,
  classified: ClassifiedParagraph[],
  rule: HeadingStyleRule,
  issues: FormattingIssue[]
): void {
  if (!rule.enabled) return;
  const headings = classified.filter((p) => p.role === role);
  if (headings.length === 0) return;

  const mismatches = headings.filter((p) => {
    const fontMismatch =
      (p.resolved.run.fontFamily || "").toLowerCase() !== rule.fontFamily.toLowerCase();
    const sizeMismatch =
      p.resolved.run.fontSizePt === undefined ||
      Math.abs(p.resolved.run.fontSizePt - rule.fontSizePt) > TOLERANCE_PT;
    const boldMismatch = Boolean(p.resolved.run.bold) !== rule.bold;
    const capsMismatch =
      Boolean(rule.uppercase) &&
      !p.resolved.run.caps &&
      p.text !== p.text.toUpperCase();
    return fontMismatch || sizeMismatch || boldMismatch || capsMismatch;
  });

  issues.push({
    id: `heading-${key}`,
    ruleKey: `headings.${key}`,
    category: "headings",
    status: mismatches.length > 0 ? "needs_correction" : "passed",
    title: `${label} style consistency`,
    description:
      mismatches.length > 0
        ? `${mismatches.length} of ${headings.length} ${label} paragraph(s) do not match the required font, size, weight, or capitalization.`
        : `All ${headings.length} ${label} paragraph(s) match requirements.`,
    expected: `${rule.fontFamily}, ${rule.fontSizePt} pt${rule.bold ? ", Bold" : ""}${
      rule.uppercase ? ", ALL CAPS" : ""
    }`,
    actual:
      mismatches.length > 0
        ? summarizeValues(
            mismatches.map(
              (p) =>
                `${p.resolved.run.fontFamily || "Default"} ${
                  p.resolved.run.fontSizePt ? `${p.resolved.run.fontSizePt}pt` : ""
                }${p.resolved.run.bold ? " Bold" : ""}`
            )
          )
        : `${rule.fontFamily}, ${rule.fontSizePt} pt${rule.bold ? ", Bold" : ""}${
            rule.uppercase ? ", ALL CAPS" : ""
          }`,
    location: `${headings.length} ${label} paragraph(s)`,
    proposedCorrection:
      mismatches.length > 0
        ? `Standardize ${label} style and direct formatting.`
        : undefined,
    affectedCount: mismatches.length,
    sampleSnippets: mismatches.slice(0, 3).map((p) => p.text.slice(0, 60)),
  });
}

function analyzeReferences(
  refParagraphs: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  issues: FormattingIssue[]
): void {
  if (refParagraphs.length === 0) return;

  const mismatches = refParagraphs.filter(
    (p) =>
      Math.abs((p.resolved.hangingIndentInches ?? 0) - rules.references.hangingIndentInches) >
      TOLERANCE_INCHES
  );

  issues.push({
    id: "references-hanging-indent",
    ruleKey: "references.hangingIndentInches",
    category: "references",
    status: mismatches.length > 0 ? "needs_correction" : "passed",
    title: "Reference entries hanging indentation",
    description:
      mismatches.length > 0
        ? `${mismatches.length} of ${refParagraphs.length} reference entries do not have a ${rules.references.hangingIndentInches}" hanging indent.`
        : `All ${refParagraphs.length} reference entries have the required hanging indent.`,
    expected: `${rules.references.hangingIndentInches}" hanging indent`,
    actual:
      mismatches.length > 0
        ? summarizeValues(
            mismatches.map((p) => `${p.resolved.hangingIndentInches ?? 0}"`)
          )
        : `${rules.references.hangingIndentInches}" hanging indent`,
    location: `References section (${refParagraphs.length} entries)`,
    proposedCorrection:
      mismatches.length > 0
        ? `Apply ${rules.references.hangingIndentInches}" hanging indent to reference entries.`
        : undefined,
    affectedCount: mismatches.length,
  });
}

function analyzeCaptions(
  captionParagraphs: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  issues: FormattingIssue[]
): void {
  if (captionParagraphs.length === 0) return;

  const mismatches = captionParagraphs.filter(
    (p) =>
      (p.resolved.run.fontFamily || "").toLowerCase() !==
        rules.captions.fontFamily.toLowerCase() ||
      p.resolved.run.fontSizePt === undefined ||
      Math.abs(p.resolved.run.fontSizePt - rules.captions.fontSizePt) > TOLERANCE_PT
  );

  issues.push({
    id: "captions-style",
    ruleKey: "captions",
    category: "captions",
    status: mismatches.length > 0 ? "needs_correction" : "passed",
    title: "Figure & Table caption formatting",
    description:
      mismatches.length > 0
        ? `${mismatches.length} of ${captionParagraphs.length} caption(s) do not match caption rules.`
        : `All ${captionParagraphs.length} caption(s) match requirements.`,
    expected: `${rules.captions.fontFamily}, ${rules.captions.fontSizePt} pt`,
    actual:
      mismatches.length > 0
        ? summarizeValues(
            mismatches.map(
              (p) =>
                `${p.resolved.run.fontFamily || "Default"} ${
                  p.resolved.run.fontSizePt ? `${p.resolved.run.fontSizePt}pt` : ""
                }`
            )
          )
        : `${rules.captions.fontFamily}, ${rules.captions.fontSizePt} pt`,
    location: `${captionParagraphs.length} caption(s)`,
    proposedCorrection:
      mismatches.length > 0 ? "Apply caption font and alignment rules." : undefined,
    affectedCount: mismatches.length,
  });
}

function summarizeValues(values: string[]): string {
  const counts = new Map<string, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) || 0) + 1);
  }
  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([val, count]) => `${val} (${count})`);
  return sorted.join(", ");
}
