export const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
export const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
export const M_NS = "http://schemas.openxmlformats.org/officeDocument/2006/math";

export interface XmlAdapter {
  parseFromString(xml: string): Document;
  serializeToString(doc: Document): string;
}

let customXmlAdapter: XmlAdapter | null = null;

export function setXmlAdapter(adapter: XmlAdapter): void {
  customXmlAdapter = adapter;
}

function getXmlAdapter(): XmlAdapter {
  if (customXmlAdapter) return customXmlAdapter;
  if (typeof DOMParser !== "undefined" && typeof XMLSerializer !== "undefined") {
    return {
      parseFromString(xml: string): Document {
        const parser = new DOMParser();
        const doc = parser.parseFromString(xml, "application/xml");
        const parserError = doc.getElementsByTagName("parsererror");
        if (parserError && parserError.length > 0) {
          throw new Error(`Malformed XML: ${parserError[0].textContent || "parse error"}`);
        }
        return doc;
      },
      serializeToString(doc: Document): string {
        const serializer = new XMLSerializer();
        return serializer.serializeToString(doc);
      },
    };
  }
  throw new Error(
    "No XML parser available. In Node.js environments, call setXmlAdapter() with @xmldom/xmldom."
  );
}

export function parseXml(xml: string): Document {
  return getXmlAdapter().parseFromString(xml);
}

export function serializeXml(doc: Document): string {
  return getXmlAdapter().serializeToString(doc);
}

/**
 * Unit conversion helpers for Word Open XML:
 * - 1 inch = 1440 twips (dxa)
 * - 1 pt = 20 twips
 * - 1 pt = 2 half-points (w:sz, w:szCs)
 * - Single line spacing = 240 (w:line with w:lineRule="auto")
 */
export function inchesToTwips(inches: number): number {
  return Math.round(inches * 1440);
}

export function twipsToInches(twips: number): number {
  return Math.round((twips / 1440) * 1000) / 1000;
}

export function ptToTwips(pt: number): number {
  return Math.round(pt * 20);
}

export function twipsToPt(twips: number): number {
  return Math.round((twips / 20) * 100) / 100;
}

export function ptToHalfPoints(pt: number): number {
  return Math.round(pt * 2);
}

export function halfPointsToPt(halfPoints: number): number {
  return halfPoints / 2;
}

export function lineSpacingToWLine(multiplier: number): number {
  return Math.round(multiplier * 240);
}

export function wLineToLineSpacing(wLine: number): number {
  return Math.round((wLine / 240) * 100) / 100;
}

/**
 * DOM helpers that work consistently across browser DOMParser and @xmldom/xmldom.
 */
export function getChildElementsByTagName(parent: Element | Document, localName: string): Element[] {
  const result: Element[] = [];
  const children = parent.childNodes;
  for (let i = 0; i < children.length; i++) {
    const node = children[i];
    if (node.nodeType === 1) {
      const el = node as Element;
      const elLocal = el.localName || el.nodeName.split(":").pop();
      if (elLocal === localName) {
        result.push(el);
      }
    }
  }
  return result;
}

export function getFirstChildByTagName(parent: Element | Document, localName: string): Element | null {
  const children = parent.childNodes;
  for (let i = 0; i < children.length; i++) {
    const node = children[i];
    if (node.nodeType === 1) {
      const el = node as Element;
      const elLocal = el.localName || el.nodeName.split(":").pop();
      if (elLocal === localName) {
        return el;
      }
    }
  }
  return null;
}

export function getDescendantsByTagName(parent: Element | Document, localName: string): Element[] {
  const byNs = parent.getElementsByTagNameNS(W_NS, localName);
  if (byNs && byNs.length > 0) {
    return Array.from(byNs);
  }
  const byPrefix = parent.getElementsByTagName(`w:${localName}`);
  if (byPrefix && byPrefix.length > 0) {
    return Array.from(byPrefix);
  }
  const byLocal = parent.getElementsByTagName(localName);
  return Array.from(byLocal);
}

export function createWElement(doc: Document, localName: string): Element {
  return doc.createElementNS(W_NS, `w:${localName}`);
}

export const SECTPR_CHILD_ORDER = [
  "headerReference",
  "footerReference",
  "footnotePr",
  "endnotePr",
  "type",
  "pgSz",
  "pgMar",
  "paperSrc",
  "pgBorders",
  "lnNumType",
  "pgNumType",
  "cols",
  "formProt",
  "vAlign",
  "noEndnote",
  "titlePg",
  "textDirection",
  "bidi",
  "rtlGutter",
  "docGrid",
  "printerSettings",
  "sectPrChange",
];

export const PPR_CHILD_ORDER = [
  "pStyle",
  "keepNext",
  "keepLines",
  "pageBreakBefore",
  "framePr",
  "widowControl",
  "numPr",
  "suppressLineNumbers",
  "pBdr",
  "shd",
  "tabs",
  "suppressAutoHyphens",
  "kinsoku",
  "wordWrap",
  "overflowPunct",
  "topLinePunct",
  "autoSpaceDE",
  "autoSpaceDN",
  "bidi",
  "adjustRightInd",
  "snapToGrid",
  "spacing",
  "ind",
  "contextualSpacing",
  "mirrorIndents",
  "suppressOverlap",
  "jc",
  "textDirection",
  "textAlignment",
  "textboxTightWrap",
  "outlineLvl",
  "divId",
  "cnfStyle",
  "rPr",
  "sectPr",
  "pPrChange",
];

export const RPR_CHILD_ORDER = [
  "rStyle",
  "rFonts",
  "b",
  "bCs",
  "i",
  "iCs",
  "caps",
  "smallCaps",
  "strike",
  "dstrike",
  "outline",
  "shadow",
  "emboss",
  "imprint",
  "noProof",
  "snapToGrid",
  "vanish",
  "webHidden",
  "color",
  "spacing",
  "w",
  "kern",
  "position",
  "sz",
  "szCs",
  "highlight",
  "u",
  "effect",
  "bdr",
  "shd",
  "fitText",
  "vertAlign",
  "rtl",
  "cs",
  "em",
  "lang",
  "eastAsianLayout",
  "specVanish",
  "oMath",
  "rPrChange",
];

export function getOrCreateWChild(
  parent: Element,
  doc: Document,
  localName: string,
  orderList?: string[]
): Element {
  const existing = getFirstChildByTagName(parent, localName);
  if (existing) return existing;
  const created = createWElement(doc, localName);

  if (orderList) {
    const targetIdx = orderList.indexOf(localName);
    if (targetIdx !== -1) {
      const children = parent.childNodes;
      for (let i = 0; i < children.length; i++) {
        const node = children[i];
        if (node.nodeType === 1) {
          const el = node as Element;
          const elLocal = el.localName || el.nodeName.split(":").pop() || "";
          const elIdx = orderList.indexOf(elLocal);
          if (elIdx !== -1 && elIdx > targetIdx) {
            parent.insertBefore(created, el);
            return created;
          }
        }
      }
    }
  }

  parent.appendChild(created);
  return created;
}

export function getWAttr(el: Element, attrLocalName: string): string | null {
  return (
    el.getAttributeNS(W_NS, attrLocalName) ||
    el.getAttribute(`w:${attrLocalName}`) ||
    el.getAttribute(attrLocalName) ||
    null
  );
}

export function setWAttr(el: Element, attrLocalName: string, value: string): void {
  el.setAttribute(`w:${attrLocalName}`, value);
}

export function removeWAttr(el: Element, attrLocalName: string): void {
  if (el.hasAttributeNS(W_NS, attrLocalName)) {
    el.removeAttributeNS(W_NS, attrLocalName);
  }
  if (el.hasAttribute(`w:${attrLocalName}`)) {
    el.removeAttribute(`w:${attrLocalName}`);
  }
  if (el.hasAttribute(attrLocalName)) {
    el.removeAttribute(attrLocalName);
  }
}

export function getElementText(el: Element): string {
  const tElements = getDescendantsByTagName(el, "t");
  if (tElements.length === 0) return "";
  return tElements.map((t) => t.textContent || "").join("");
}
