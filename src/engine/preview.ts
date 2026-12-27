import { sanitizeTextForHtml } from "./security";
import type { LoadedDocxPackage } from "./docx-package";
import { StyleResolver } from "./style-resolver";
import { classifyDocumentParagraphs, type ParagraphRole } from "./structure-detector";
import type { FormattingRuleSet } from "./schema";

export interface PreviewBlock {
  index: number;
  role: ParagraphRole;
  text: string;
  beforeStyle: {
    fontFamily: string;
    fontSizePt: number;
    lineSpacing: number;
    alignment: string;
    bold: boolean;
    italic: boolean;
  };
  afterStyle: {
    fontFamily: string;
    fontSizePt: number;
    lineSpacing: number;
    alignment: string;
    bold: boolean;
    italic: boolean;
  };
  hasIssue: boolean;
  hasEquation: boolean;
  hasDrawing: boolean;
}

export interface DocumentPreviewData {
  blocks: PreviewBlock[];
  totalParagraphs: number;
  truncated: boolean;
  caveats: string[];
}

const MAX_PREVIEW_BLOCKS = 120;

export function buildDocumentPreview(
  pkg: LoadedDocxPackage,
  rules: FormattingRuleSet
): DocumentPreviewData {
  const styleResolver = new StyleResolver(pkg.stylesXmlDoc);
  const classified = classifyDocumentParagraphs(pkg.documentXmlDoc, styleResolver);

  const nonEmpty = classified.filter(
    (p) => p.role !== "empty" && p.role !== "table_cell"
  );
  const truncated = nonEmpty.length > MAX_PREVIEW_BLOCKS;
  const slice = nonEmpty.slice(0, MAX_PREVIEW_BLOCKS);

  const blocks: PreviewBlock[] = slice.map((p) => {
    const beforeFont = p.resolved.run.fontFamily || "Default";
    const beforeSize = p.resolved.run.fontSizePt ?? 12;
    const beforeLine = p.resolved.lineSpacing ?? 1.15;
    const beforeAlign = p.resolved.alignment || "left";
    const beforeBold = Boolean(p.resolved.run.bold);
    const beforeItalic = Boolean(p.resolved.run.italic);

    let afterFont = beforeFont;
    let afterSize = beforeSize;
    let afterLine = beforeLine;
    let afterAlign = beforeAlign;
    let afterBold = beforeBold;
    let afterItalic = beforeItalic;

    if (p.role === "body" && rules.body.enabled) {
      afterFont = rules.body.fontFamily;
      afterSize = rules.body.fontSizePt;
      afterLine = rules.body.lineSpacing;
      afterAlign = rules.body.alignment;
    } else if (p.role === "heading1" && rules.headings.h1.enabled) {
      afterFont = rules.headings.h1.fontFamily;
      afterSize = rules.headings.h1.fontSizePt;
      afterBold = rules.headings.h1.bold;
      afterItalic = rules.headings.h1.italic;
      afterAlign = rules.headings.h1.alignment;
    } else if (p.role === "heading2" && rules.headings.h2.enabled) {
      afterFont = rules.headings.h2.fontFamily;
      afterSize = rules.headings.h2.fontSizePt;
      afterBold = rules.headings.h2.bold;
      afterItalic = rules.headings.h2.italic;
      afterAlign = rules.headings.h2.alignment;
    } else if (p.role === "heading3" && rules.headings.h3.enabled) {
      afterFont = rules.headings.h3.fontFamily;
      afterSize = rules.headings.h3.fontSizePt;
      afterBold = rules.headings.h3.bold;
      afterItalic = rules.headings.h3.italic;
      afterAlign = rules.headings.h3.alignment;
    } else if (p.role === "caption" && rules.captions.enabled) {
      afterFont = rules.captions.fontFamily;
      afterSize = rules.captions.fontSizePt;
      afterItalic = rules.captions.italic;
      afterAlign = rules.captions.alignment;
    }

    const hasIssue =
      beforeFont.toLowerCase() !== afterFont.toLowerCase() ||
      Math.abs(beforeSize - afterSize) > 0.25 ||
      Math.abs(beforeLine - afterLine) > 0.05 ||
      beforeAlign !== afterAlign;

    return {
      index: p.index,
      role: p.role,
      text: sanitizeTextForHtml(p.text),
      beforeStyle: {
        fontFamily: beforeFont,
        fontSizePt: beforeSize,
        lineSpacing: beforeLine,
        alignment: beforeAlign,
        bold: beforeBold,
        italic: beforeItalic,
      },
      afterStyle: {
        fontFamily: afterFont,
        fontSizePt: afterSize,
        lineSpacing: afterLine,
        alignment: afterAlign,
        bold: afterBold,
        italic: afterItalic,
      },
      hasIssue,
      hasEquation: p.hasEquation,
      hasDrawing: p.hasDrawing,
    };
  });

  const caveats: string[] = [
    "Browser preview is an approximate structural visualization, not an exact Microsoft Word page render.",
    "Exact pagination, page breaks, headers/footers, and Table of Contents page numbers must be verified in Microsoft Word or LibreOffice.",
  ];
  if (truncated) {
    caveats.push(
      `Preview shows the first ${MAX_PREVIEW_BLOCKS} non-empty paragraphs out of ${nonEmpty.length}. All paragraphs are still processed in the exported DOCX.`
    );
  }

  return {
    blocks,
    totalParagraphs: nonEmpty.length,
    truncated,
    caveats,
  };
}
