import {
  getFirstChildByTagName,
  getDescendantsByTagName,
} from "./xml";
import { StyleResolver, type ResolvedParagraphFormatting } from "./style-resolver";

export type ParagraphRole =
  | "title"
  | "preliminary"
  | "abstract"
  | "heading1"
  | "heading2"
  | "heading3"
  | "heading4"
  | "body"
  | "caption"
  | "reference"
  | "appendix"
  | "quote"
  | "toc"
  | "table_cell"
  | "empty";

export type AcademicSectionKind =
  | "title_page"
  | "copyright_page"
  | "committee_page"
  | "declaration"
  | "certificate"
  | "acknowledgements"
  | "abstract"
  | "table_of_contents"
  | "list_of_figures"
  | "list_of_tables"
  | "main_chapters"
  | "references"
  | "appendices"
  | "vita";

export interface ClassifiedParagraph {
  index: number;
  element: Element;
  role: ParagraphRole;
  text: string;
  hasEquation: boolean;
  hasDrawing: boolean;
  hasNumPr: boolean;
  resolved: ResolvedParagraphFormatting;
}

export interface DocumentStructureSummary {
  paragraphs: ClassifiedParagraph[];
  detectedSections: Record<AcademicSectionKind, boolean>;
  sectionHeadings: Array<{
    index: number;
    text: string;
    role: ParagraphRole;
  }>;
}

interface ParagraphScanInfo {
  text: string;
  hasEquation: boolean;
  hasDrawing: boolean;
  hasTocInstr: boolean;
}

function scanParagraphSubtree(pEl: Element): ParagraphScanInfo {
  let text = "";
  let hasEquation = false;
  let hasDrawing = false;
  let hasTocInstr = false;

  const stack: Node[] = [pEl];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node.nodeType !== 1) continue;
    const el = node as Element;
    const local = el.localName || el.nodeName.split(":").pop();

    if (local === "t") {
      text += el.textContent || "";
      continue;
    }
    if (local === "oMath") {
      hasEquation = true;
    } else if (local === "drawing" || local === "pict") {
      hasDrawing = true;
    } else if (local === "instrText" && (el.textContent || "").includes("TOC")) {
      hasTocInstr = true;
    }

    const children = el.childNodes;
    for (let i = children.length - 1; i >= 0; i--) {
      stack.push(children[i]);
    }
  }

  return { text: text.trim(), hasEquation, hasDrawing, hasTocInstr };
}

export function classifyDocumentStructure(
  documentXmlDoc: Document,
  styleResolver: StyleResolver,
  manualOverrides?: Record<number, ParagraphRole>
): DocumentStructureSummary {
  const allParagraphs = getDescendantsByTagName(documentXmlDoc, "p");
  const results: ClassifiedParagraph[] = [];
  const sectionHeadings: Array<{ index: number; text: string; role: ParagraphRole }> = [];

  const detectedSections: Record<AcademicSectionKind, boolean> = {
    title_page: false,
    copyright_page: false,
    committee_page: false,
    declaration: false,
    certificate: false,
    acknowledgements: false,
    abstract: false,
    table_of_contents: false,
    list_of_figures: false,
    list_of_tables: false,
    main_chapters: false,
    references: false,
    appendices: false,
    vita: false,
  };

  let activeSection:
    | "none"
    | "preliminary"
    | "abstract"
    | "main"
    | "references"
    | "appendix" = "none";

  for (let i = 0; i < allParagraphs.length; i++) {
    const pEl = allParagraphs[i];
    const scan = scanParagraphSubtree(pEl);
    const resolved = styleResolver.resolveParagraphFormatting(pEl);
    const pPr = getFirstChildByTagName(pEl, "pPr");
    const hasNumPr = Boolean(pPr && getFirstChildByTagName(pPr, "numPr"));

    let role: ParagraphRole = "body";

    if (manualOverrides && manualOverrides[i]) {
      role = manualOverrides[i];
    } else if (isInsideTable(pEl)) {
      role = "table_cell";
    } else if (scan.text.length === 0 && !scan.hasDrawing && !scan.hasEquation) {
      role = "empty";
    } else {
      role = detectRoleFromStyleAndText(
        scan.text,
        resolved,
        scan.hasTocInstr,
        activeSection
      );
    }

    // Track academic section transitions from heading/short-line markers
    const cleanMarker = scan.text.toLowerCase().replace(/[:.\d\s]+/g, " ").trim();
    if (role === "heading1" || role === "heading2" || scan.text.length < 60) {
      if (cleanMarker === "abstract") {
        activeSection = "abstract";
        detectedSections.abstract = true;
      } else if (
        i < 35 &&
        (cleanMarker.includes("copyright by") || cleanMarker === "all rights reserved")
      ) {
        activeSection = "preliminary";
        detectedSections.copyright_page = true;
      } else if (
        cleanMarker === "committee" ||
        cleanMarker === "committee page" ||
        cleanMarker.includes("thesis committee") ||
        cleanMarker.includes("dissertation committee") ||
        cleanMarker.includes("committee on") ||
        cleanMarker.includes("approved by the committee") ||
        cleanMarker.includes("members of the committee")
      ) {
        activeSection = "preliminary";
        detectedSections.committee_page = true;
      } else if (cleanMarker === "vita" || cleanMarker === "curriculum vitae") {
        activeSection = "appendix";
        detectedSections.vita = true;
      } else if (
        cleanMarker.includes("declaration") ||
        cleanMarker.includes("author s declaration")
      ) {
        activeSection = "preliminary";
        detectedSections.declaration = true;
      } else if (
        cleanMarker.includes("certificate") ||
        cleanMarker.includes("thesis approval")
      ) {
        activeSection = "preliminary";
        detectedSections.certificate = true;
      } else if (
        cleanMarker.includes("acknowledgement") ||
        cleanMarker.includes("acknowledgment")
      ) {
        activeSection = "preliminary";
        detectedSections.acknowledgements = true;
      } else if (cleanMarker === "table of contents" || scan.hasTocInstr) {
        detectedSections.table_of_contents = true;
      } else if (cleanMarker === "list of figures") {
        activeSection = "preliminary";
        detectedSections.list_of_figures = true;
      } else if (cleanMarker === "list of tables") {
        activeSection = "preliminary";
        detectedSections.list_of_tables = true;
      } else if (
        cleanMarker === "references" ||
        cleanMarker === "bibliography" ||
        cleanMarker === "works cited" ||
        cleanMarker === "reference list"
      ) {
        activeSection = "references";
        detectedSections.references = true;
      } else if (
        /^appendix(\s+[a-z0-9]+)?$/i.test(cleanMarker) ||
        cleanMarker.startsWith("appendix ")
      ) {
        activeSection = "appendix";
        detectedSections.appendices = true;
      } else if (
        role === "heading1" &&
        (cleanMarker.startsWith("chapter ") ||
          cleanMarker.includes("introduction") ||
          cleanMarker.includes("methodology") ||
          cleanMarker.includes("literature review"))
      ) {
        activeSection = "main";
        detectedSections.main_chapters = true;
      }
    }

    if (role === "title" || (i < 5 && scan.text.length > 0 && activeSection === "none")) {
      detectedSections.title_page = true;
    }

    if (
      role === "heading1" ||
      role === "heading2" ||
      role === "title"
    ) {
      sectionHeadings.push({ index: i, text: scan.text, role });
    }

    results.push({
      index: i,
      element: pEl,
      role,
      text: scan.text,
      hasEquation: scan.hasEquation,
      hasDrawing: scan.hasDrawing,
      hasNumPr,
      resolved,
    });
  }

  return {
    paragraphs: results,
    detectedSections,
    sectionHeadings,
  };
}

export function classifyDocumentParagraphs(
  documentXmlDoc: Document,
  styleResolver: StyleResolver,
  manualOverrides?: Record<number, ParagraphRole>
): ClassifiedParagraph[] {
  return classifyDocumentStructure(documentXmlDoc, styleResolver, manualOverrides).paragraphs;
}

function isInsideTable(el: Element): boolean {
  let parent = el.parentNode;
  while (parent && parent.nodeType === 1) {
    const pEl = parent as Element;
    const local = pEl.localName || pEl.nodeName.split(":").pop();
    if (local === "tbl") return true;
    parent = parent.parentNode;
  }
  return false;
}

function detectRoleFromStyleAndText(
  text: string,
  resolved: ResolvedParagraphFormatting,
  hasTocInstr: boolean,
  activeSection: "none" | "preliminary" | "abstract" | "main" | "references" | "appendix"
): ParagraphRole {
  const styleIdLower = (resolved.styleId || "").toLowerCase();
  const styleNameLower = (resolved.styleName || "").toLowerCase();

  // TOC entries
  if (
    styleIdLower.startsWith("toc") ||
    styleNameLower.startsWith("toc") ||
    hasTocInstr
  ) {
    return "toc";
  }

  // Title
  if (styleIdLower === "title" || styleNameLower === "title") {
    return "title";
  }

  // Headings by styleId/styleName
  if (
    styleIdLower === "heading1" ||
    styleNameLower === "heading 1" ||
    resolved.outlineLvl === 0
  ) {
    return "heading1";
  }
  if (
    styleIdLower === "heading2" ||
    styleNameLower === "heading 2" ||
    resolved.outlineLvl === 1
  ) {
    return "heading2";
  }
  if (
    styleIdLower === "heading3" ||
    styleNameLower === "heading 3" ||
    resolved.outlineLvl === 2
  ) {
    return "heading3";
  }
  if (
    styleIdLower === "heading4" ||
    styleNameLower === "heading 4" ||
    resolved.outlineLvl === 3
  ) {
    return "heading4";
  }

  // Captions
  if (
    styleIdLower.includes("caption") ||
    styleNameLower.includes("caption") ||
    /^(Figure|Fig\.|Table)\s+\d+[:.\s]/i.test(text)
  ) {
    return "caption";
  }

  // Quotes
  if (
    styleIdLower.includes("quote") ||
    styleNameLower.includes("quote") ||
    styleIdLower.includes("blocktext")
  ) {
    return "quote";
  }

  // References
  if (
    styleIdLower.includes("bibliography") ||
    styleNameLower.includes("bibliography") ||
    styleIdLower.includes("reference") ||
    activeSection === "references"
  ) {
    const clean = text.toLowerCase().trim();
    if (
      clean === "references" ||
      clean === "bibliography" ||
      clean === "works cited"
    ) {
      return "heading1";
    }
    return "reference";
  }

  if (activeSection === "abstract") {
    const clean = text.toLowerCase().trim();
    if (clean === "abstract") return "heading1";
    return "abstract";
  }

  if (activeSection === "preliminary") {
    return "preliminary";
  }

  if (activeSection === "appendix") {
    return "appendix";
  }

  return "body";
}
