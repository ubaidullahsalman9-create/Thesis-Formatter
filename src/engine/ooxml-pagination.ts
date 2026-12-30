import {
  getChildElementsByTagName,
  getDescendantsByTagName,
  getOrCreateWChild,
  parseXml,
  R_NS,
  SECTPR_CHILD_ORDER,
  serializeXml,
  setWAttr,
  W_NS,
} from "./xml";
import type { LoadedDocxPackage } from "./docx-package";
import type { FormattingRuleSet } from "./schema";

const FOOTER_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml";
const FOOTER_REL_TYPE =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer";
const HEADER_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml";
const HEADER_REL_TYPE =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/header";

function buildPageNumberPartXml(
  tag: "ftr" | "hdr",
  fontFamily: string,
  fontSizePt: number,
  alignment: "center" | "right"
): string {
  const halfPts = Math.round(fontSizePt * 2);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:${tag} xmlns:w="${W_NS}" xmlns:r="${R_NS}">
  <w:p>
    <w:pPr>
      <w:jc w:val="${alignment}"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXmlAttr(fontFamily)}" w:hAnsi="${escapeXmlAttr(fontFamily)}" w:cs="${escapeXmlAttr(fontFamily)}"/>
        <w:sz w:val="${halfPts}"/>
        <w:szCs w:val="${halfPts}"/>
      </w:rPr>
      <w:fldChar w:fldCharType="begin"/>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXmlAttr(fontFamily)}" w:hAnsi="${escapeXmlAttr(fontFamily)}" w:cs="${escapeXmlAttr(fontFamily)}"/>
        <w:sz w:val="${halfPts}"/>
        <w:szCs w:val="${halfPts}"/>
      </w:rPr>
      <w:instrText xml:space="preserve"> PAGE </w:instrText>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXmlAttr(fontFamily)}" w:hAnsi="${escapeXmlAttr(fontFamily)}" w:cs="${escapeXmlAttr(fontFamily)}"/>
        <w:sz w:val="${halfPts}"/>
        <w:szCs w:val="${halfPts}"/>
      </w:rPr>
      <w:fldChar w:fldCharType="separate"/>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXmlAttr(fontFamily)}" w:hAnsi="${escapeXmlAttr(fontFamily)}" w:cs="${escapeXmlAttr(fontFamily)}"/>
        <w:sz w:val="${halfPts}"/>
        <w:szCs w:val="${halfPts}"/>
      </w:rPr>
      <w:t>1</w:t>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="${escapeXmlAttr(fontFamily)}" w:hAnsi="${escapeXmlAttr(fontFamily)}" w:cs="${escapeXmlAttr(fontFamily)}"/>
        <w:sz w:val="${halfPts}"/>
        <w:szCs w:val="${halfPts}"/>
      </w:rPr>
      <w:fldChar w:fldCharType="end"/>
    </w:r>
  </w:p>
</w:${tag}>`;
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Installs real Word PAGE field footers, [Content_Types].xml overrides,
 * word/_rels/document.xml.rels relationships, w:footerReference, w:titlePg,
 * and section-specific w:pgNumType transitions.
 */
export async function applyVisiblePageNumbering(
  pkg: LoadedDocxPackage,
  rules: FormattingRuleSet
): Promise<{ sectionsUpdated: number }> {
  const doc = pkg.documentXmlDoc;
  const root = doc.documentElement;
  if (!root.getAttribute("xmlns:r")) {
    root.setAttribute("xmlns:r", R_NS);
  }

  const sectPrsAll = getDescendantsByTagName(doc, "sectPr");
  const allowedPos = rules.pageNumbering.allowedPositions || [rules.pageNumbering.position];
  const allowFooter = allowedPos.some((p) => p.startsWith("footer-"));
  const allowHeader = allowedPos.some((p) => p.startsWith("header-"));

  // Preserve compliant existing page numbering when multiple positions are permitted
  const hasLandscapeTopViolation =
    Boolean(rules.pageNumbering.landscapeNoTopPageNumbers) &&
    sectPrsAll.some((s) => {
      const pgSz = getChildElementsByTagName(s, "pgSz")[0];
      if (!pgSz) return false;
      const orient = pgSz.getAttribute("w:orient") || pgSz.getAttribute("orient");
      const w = parseInt(pgSz.getAttribute("w:w") || pgSz.getAttribute("w") || "0", 10);
      const h = parseInt(pgSz.getAttribute("w:h") || pgSz.getAttribute("h") || "0", 10);
      const isLand = orient === "landscape" || (w > 0 && h > 0 && w > h);
      return isLand && getChildElementsByTagName(s, "headerReference").length > 0;
    });

  if (
    !hasLandscapeTopViolation &&
    rules.pageNumbering.allowedPositions &&
    rules.pageNumbering.allowedPositions.length > 1 &&
    sectPrsAll.length > 0 &&
    sectPrsAll.every(
      (s) =>
        (allowFooter && getChildElementsByTagName(s, "footerReference").length > 0) ||
        (allowHeader && getChildElementsByTagName(s, "headerReference").length > 0)
    )
  ) {
    return { sectionsUpdated: 0 };
  }

  const useHeader =
    rules.pageNumbering.position === "header-right" ||
    rules.pageNumbering.position === "header-center";
  const alignment =
    rules.pageNumbering.position === "footer-right" ||
    rules.pageNumbering.position === "header-right"
      ? "right"
      : "center";
  const fontFamily = rules.body.fontFamily || "Times New Roman";
  const fontSizePt = rules.body.fontSizePt || 12;

  const partPathPrelim = useHeader ? "word/header_prelim.xml" : "word/footer_prelim.xml";
  const partPathMain = useHeader ? "word/header_main.xml" : "word/footer_main.xml";
  const partXml = buildPageNumberPartXml(
    useHeader ? "hdr" : "ftr",
    fontFamily,
    fontSizePt,
    alignment
  );
  const contentType = useHeader ? HEADER_CONTENT_TYPE : FOOTER_CONTENT_TYPE;
  const relType = useHeader ? HEADER_REL_TYPE : FOOTER_REL_TYPE;
  const refTag = useHeader ? "headerReference" : "footerReference";

  pkg.extraXmlParts.set(partPathPrelim, partXml);
  pkg.extraXmlParts.set(partPathMain, partXml);

  // 1. Update [Content_Types].xml
  const ctEntry = pkg.zip.file("[Content_Types].xml");
  if (ctEntry) {
    const ctXmlStr = await ctEntry.async("string");
    const ctDoc = parseXml(ctXmlStr);
    const typesRoot = ctDoc.documentElement;
    ensureContentTypeOverride(ctDoc, typesRoot, `/${partPathPrelim}`, contentType);
    ensureContentTypeOverride(ctDoc, typesRoot, `/${partPathMain}`, contentType);
    pkg.extraXmlParts.set("[Content_Types].xml", serializeXml(ctDoc));
  }

  // 2. Update word/_rels/document.xml.rels
  const relsEntry = pkg.zip.file("word/_rels/document.xml.rels");
  const relsXmlStr = relsEntry
    ? await relsEntry.async("string")
    : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
  const relsDoc = parseXml(relsXmlStr);
  const relsRoot = relsDoc.documentElement;

  const prelimRelId = ensureRelationship(
    relsDoc,
    relsRoot,
    relType,
    useHeader ? "header_prelim.xml" : "footer_prelim.xml"
  );
  const mainRelId = ensureRelationship(
    relsDoc,
    relsRoot,
    relType,
    useHeader ? "header_main.xml" : "footer_main.xml"
  );
  pkg.extraXmlParts.set("word/_rels/document.xml.rels", serializeXml(relsDoc));

  // 3. Attach w:footerReference / w:headerReference, w:titlePg, and w:pgNumType to w:sectPr elements
  const sectPrs = getDescendantsByTagName(doc, "sectPr");
  const totalSections = sectPrs.length;

  sectPrs.forEach((sectPr, idx) => {
    // Remove existing default reference of this type to avoid duplicates
    const existingRefs = getChildElementsByTagName(sectPr, refTag);
    for (const f of existingRefs) {
      if ((f.getAttribute("w:type") || f.getAttribute("type")) === "default") {
        sectPr.removeChild(f);
      }
    }

    const isLastSection = idx === totalSections - 1;
    const isPrelimSection = totalSections > 1 && !isLastSection;

    if (useHeader && rules.pageNumbering.headerDistanceInches !== undefined) {
      const pgMar = getOrCreateWChild(sectPr, doc, "pgMar", SECTPR_CHILD_ORDER);
      const distIn =
        isPrelimSection && rules.pageNumbering.preliminaryHeaderDistanceInches !== undefined
          ? rules.pageNumbering.preliminaryHeaderDistanceInches
          : rules.pageNumbering.headerDistanceInches;
      setWAttr(pgMar, "header", String(Math.round(distIn * 1440)));
    }

    const partRef = getOrCreateWChild(sectPr, doc, refTag, SECTPR_CHILD_ORDER);
    setWAttr(partRef, "type", "default");
    partRef.setAttribute("r:id", isPrelimSection ? prelimRelId : mainRelId);

    // Suppress page number on first page (Title Page) of first section
    if (idx === 0 && rules.pageNumbering.suppressOnFirstPage) {
      getOrCreateWChild(sectPr, doc, "titlePg", SECTPR_CHILD_ORDER);
    }

    const pgNumType = getOrCreateWChild(sectPr, doc, "pgNumType", SECTPR_CHILD_ORDER);
    if (rules.pageNumbering.continuousArabic) {
      setWAttr(pgNumType, "fmt", "decimal");
      pgNumType.removeAttribute("w:start");
      pgNumType.removeAttribute("start");
    } else if (isPrelimSection) {
      const prelimFmt =
        rules.pageNumbering.preliminaryFormat === "decimal" ? "decimal" : "lowerRoman";
      setWAttr(pgNumType, "fmt", prelimFmt);
      // UW-Madison: first numbered preliminary page starts at Roman numeral i (not shifted by unnumbered title/copyright pages)
      if (rules.pageNumbering.excludeTitleAndCopyrightFromPrelimCount && idx === 1) {
        setWAttr(pgNumType, "start", "1");
      }
    } else {
      setWAttr(pgNumType, "fmt", "decimal");
      // Restart at 1 on Chapter 1 if preliminary section used lowerRoman
      if (totalSections > 1 && rules.pageNumbering.preliminaryFormat === "lowerRoman") {
        setWAttr(pgNumType, "start", "1");
      }
    }
  });

  return { sectionsUpdated: totalSections };
}

function ensureContentTypeOverride(
  ctDoc: Document,
  typesRoot: Element,
  partName: string,
  contentType: string
): void {
  const overrides = Array.from(typesRoot.getElementsByTagName("Override"));
  const exists = overrides.some((el) => el.getAttribute("PartName") === partName);
  if (exists) return;
  const ns = typesRoot.namespaceURI || "http://schemas.openxmlformats.org/package/2006/content-types";
  const ov = ctDoc.createElementNS(ns, "Override");
  ov.setAttribute("PartName", partName);
  ov.setAttribute("ContentType", contentType);
  typesRoot.appendChild(ov);
}

function ensureRelationship(
  relsDoc: Document,
  relsRoot: Element,
  type: string,
  target: string
): string {
  const rels = Array.from(relsRoot.getElementsByTagName("Relationship"));
  const existing = rels.find(
    (el) => el.getAttribute("Target") === target && el.getAttribute("Type") === type
  );
  if (existing) {
    return existing.getAttribute("Id") || "rIdFooter";
  }

  let maxNum = 10;
  for (const r of rels) {
    const id = r.getAttribute("Id") || "";
    const m = id.match(/^rId(\d+)$/);
    if (m) {
      maxNum = Math.max(maxNum, parseInt(m[1], 10));
    }
  }
  const newId = `rId${maxNum + 1}`;
  const ns =
    relsRoot.namespaceURI || "http://schemas.openxmlformats.org/package/2006/relationships";
  const rel = relsDoc.createElementNS(ns, "Relationship");
  rel.setAttribute("Id", newId);
  rel.setAttribute("Type", type);
  rel.setAttribute("Target", target);
  relsRoot.appendChild(rel);
  return newId;
}
