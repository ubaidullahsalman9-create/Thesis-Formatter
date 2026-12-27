import {
  createWElement,
  getFirstChildByTagName,
  getOrCreateWChild,
  lineSpacingToWLine,
  PPR_CHILD_ORDER,
  ptToHalfPoints,
  ptToTwips,
  RPR_CHILD_ORDER,
  setWAttr,
} from "./xml";
import type { FormattingRuleSet, UserTitlePageMetadata } from "./schema";
import type { ClassifiedParagraph } from "./structure-detector";

export interface TitlePageAuditResult {
  hasTitleParagraph: boolean;
  missingFields: Array<keyof UserTitlePageMetadata>;
}

/**
 * Inspects the first 15 paragraphs + optional user-provided metadata to detect
 * missing required title-page information without ever fabricating values.
 */
export function detectMissingTitlePageFields(
  classified: ClassifiedParagraph[],
  userMeta?: Partial<UserTitlePageMetadata>
): TitlePageAuditResult {
  const topText = classified
    .slice(0, 15)
    .map((p) => p.text)
    .join(" ")
    .toLowerCase();

  const hasTitleParagraph = classified.some((p) => p.role === "title");
  const missingFields: Array<keyof UserTitlePageMetadata> = [];

  if (!userMeta?.thesisTitle?.trim() && !hasTitleParagraph) {
    missingFields.push("thesisTitle");
  }
  if (!userMeta?.studentName?.trim() && !/\bby\s+[a-z]{2,}/i.test(topText)) {
    missingFields.push("studentName");
  }
  if (!userMeta?.university?.trim() && !/university|institute|college/i.test(topText)) {
    missingFields.push("university");
  }
  if (!userMeta?.degree?.trim() && !/doctor of philosophy|master of|ph\.?d\.?|m\.?s\.?/i.test(topText)) {
    missingFields.push("degree");
  }
  if (!userMeta?.department?.trim() && !/department|school|faculty/i.test(topText)) {
    missingFields.push("department");
  }
  if (!userMeta?.graduationDate?.trim() && !/\b(20\d{2}|january|may|august|december)\b/i.test(topText)) {
    missingFields.push("graduationDate");
  }

  return { hasTitleParagraph, missingFields };
}

/**
 * Formats existing title-page paragraphs, and if the user explicitly supplied
 * title-page metadata fields, prepends a clean, centered title-page section
 * using ONLY user-provided values (never fabricating signatures or approvals).
 */
export function applyTitlePageFormatting(
  doc: Document,
  classified: ClassifiedParagraph[],
  rules: FormattingRuleSet,
  userMeta?: Partial<UserTitlePageMetadata>
): number {
  let count = 0;
  const fontFamily = rules.body.fontFamily || "Times New Roman";
  const fontSizePt = rules.body.fontSizePt || 12;

  // Format existing title paragraphs
  const titleParagraphs = classified.filter((p) => p.role === "title");
  for (const tp of titleParagraphs) {
    const pPr = getOrCreateWChild(tp.element, doc, "pPr", PPR_CHILD_ORDER);
    const jc = getOrCreateWChild(pPr, doc, "jc", PPR_CHILD_ORDER);
    setWAttr(jc, "val", "center");
    const spacing = getOrCreateWChild(pPr, doc, "spacing", PPR_CHILD_ORDER);
    setWAttr(spacing, "line", String(lineSpacingToWLine(rules.body.lineSpacing)));
    setWAttr(spacing, "lineRule", "auto");
    setWAttr(spacing, "after", String(ptToTwips(12)));
    count++;
  }

  // If user provided explicit metadata and document lacks a structured title block,
  // prepend a clean user-authored title block + page break (never invent fields).
  const hasAnyUserField = Boolean(
    userMeta &&
      (userMeta.thesisTitle?.trim() ||
        userMeta.studentName?.trim() ||
        userMeta.university?.trim())
  );

  if (hasAnyUserField && userMeta) {
    const body = getFirstChildByTagName(doc.documentElement, "body");
    if (body) {
      const lines: Array<{
        text: string;
        bold?: boolean;
        uppercase?: boolean;
        sizePt?: number;
        afterPt?: number;
      }> = [];

      const isUF = rules.id === "university-of-florida";
      const isUMich = rules.id === "university-of-michigan";

      if (userMeta.thesisTitle?.trim()) {
        lines.push({
          text: userMeta.thesisTitle.trim(),
          bold: !isUF,
          uppercase: isUF,
          sizePt: isUF ? fontSizePt : Math.max(fontSizePt, 14),
          afterPt: 24,
        });
      }
      if (userMeta.studentName?.trim()) {
        lines.push({ text: isUF ? "By" : "by", afterPt: 6 });
        lines.push({
          text: userMeta.studentName.trim(),
          bold: !isUF,
          uppercase: isUF,
          afterPt: 24,
        });
      }
      if (userMeta.degree?.trim()) {
        const phrasing = isUMich
          ? `A dissertation submitted in partial fulfillment of the requirements for the degree of ${userMeta.degree.trim()}`
          : isUF
          ? `A THESIS/DISSERTATION PRESENTED TO THE GRADUATE SCHOOL IN PARTIAL FULFILLMENT OF THE REQUIREMENTS FOR THE DEGREE OF ${userMeta.degree.trim()}`
          : `A thesis/dissertation submitted in partial fulfillment of the requirements for the degree of ${userMeta.degree.trim()}`;
        lines.push({ text: phrasing, afterPt: 12 });
      }
      if (userMeta.department?.trim()) {
        lines.push({ text: userMeta.department.trim(), afterPt: 6 });
      }
      if (userMeta.university?.trim()) {
        lines.push({
          text: userMeta.university.trim(),
          bold: !isUF,
          uppercase: isUF,
          afterPt: 18,
        });
      }
      if (userMeta.supervisorOrCommittee?.trim()) {
        lines.push({
          text: isUMich
            ? `Doctoral Committee:\n${userMeta.supervisorOrCommittee.trim()}`
            : `Committee / Supervisor: ${userMeta.supervisorOrCommittee.trim()}`,
          afterPt: 18,
        });
      }
      if (userMeta.graduationDate?.trim()) {
        lines.push({ text: userMeta.graduationDate.trim(), afterPt: 12 });
      }

      const firstChild = body.firstChild;
      for (const line of lines) {
        const p = createCenteredTitleParagraph(
          doc,
          line.text,
          fontFamily,
          line.sizePt ?? fontSizePt,
          Boolean(line.bold),
          Boolean(line.uppercase),
          line.afterPt ?? 12
        );
        body.insertBefore(p, firstChild);
        count++;
      }

      // Add a page break paragraph after the title block
      const brP = createWElement(doc, "p");
      const brR = createWElement(doc, "r");
      const br = createWElement(doc, "br");
      setWAttr(br, "type", "page");
      brR.appendChild(br);
      brP.appendChild(brR);
      body.insertBefore(brP, firstChild);
    }
  }

  return count;
}

function createCenteredTitleParagraph(
  doc: Document,
  text: string,
  fontFamily: string,
  fontSizePt: number,
  bold: boolean,
  uppercase: boolean,
  afterPt: number
): Element {
  const p = createWElement(doc, "p");
  const pPr = getOrCreateWChild(p, doc, "pPr", PPR_CHILD_ORDER);
  const jc = getOrCreateWChild(pPr, doc, "jc", PPR_CHILD_ORDER);
  setWAttr(jc, "val", "center");
  const spacing = getOrCreateWChild(pPr, doc, "spacing", PPR_CHILD_ORDER);
  setWAttr(spacing, "line", String(lineSpacingToWLine(1.5)));
  setWAttr(spacing, "lineRule", "auto");
  setWAttr(spacing, "after", String(ptToTwips(afterPt)));

  const r = createWElement(doc, "r");
  const rPr = getOrCreateWChild(r, doc, "rPr", RPR_CHILD_ORDER);
  const rFonts = getOrCreateWChild(rPr, doc, "rFonts", RPR_CHILD_ORDER);
  setWAttr(rFonts, "ascii", fontFamily);
  setWAttr(rFonts, "hAnsi", fontFamily);
  setWAttr(rFonts, "cs", fontFamily);
  const sz = getOrCreateWChild(rPr, doc, "sz", RPR_CHILD_ORDER);
  setWAttr(sz, "val", String(ptToHalfPoints(fontSizePt)));
  if (bold) {
    const b = getOrCreateWChild(rPr, doc, "b", RPR_CHILD_ORDER);
    setWAttr(b, "val", "1");
  }
  if (uppercase) {
    const caps = getOrCreateWChild(rPr, doc, "caps", RPR_CHILD_ORDER);
    setWAttr(caps, "val", "1");
  }
  const t = createWElement(doc, "t");
  t.textContent = text;
  r.appendChild(t);
  p.appendChild(r);
  return p;
}
