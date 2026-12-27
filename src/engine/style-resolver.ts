import {
  getFirstChildByTagName,
  getChildElementsByTagName,
  getWAttr,
  halfPointsToPt,
  twipsToPt,
  twipsToInches,
  wLineToLineSpacing,
} from "./xml";
import type { Alignment } from "./schema";

export interface ResolvedRunFormatting {
  fontFamily?: string;
  fontSizePt?: number;
  bold?: boolean;
  italic?: boolean;
  caps?: boolean;
  colorHex?: string;
}

export interface ResolvedParagraphFormatting {
  styleId?: string;
  styleName?: string;
  outlineLvl?: number;
  alignment?: Alignment;
  lineSpacing?: number;
  spaceBeforePt?: number;
  spaceAfterPt?: number;
  firstLineIndentInches?: number;
  hangingIndentInches?: number;
  keepNext?: boolean;
  pageBreakBefore?: boolean;
  run: ResolvedRunFormatting;
}

interface RawStyleDef {
  styleId: string;
  name?: string;
  type?: string;
  basedOn?: string;
  isDefault?: boolean;
  pPr: Element | null;
  rPr: Element | null;
}

export class StyleResolver {
  private stylesMap = new Map<string, RawStyleDef>();
  private defaultParagraphStyleId: string | null = null;
  private docDefaultPPr: Element | null = null;
  private docDefaultRPr: Element | null = null;

  constructor(stylesXmlDoc: Document | null) {
    if (!stylesXmlDoc) return;
    const root = stylesXmlDoc.documentElement;
    if (!root) return;

    const docDefaults = getFirstChildByTagName(root, "docDefaults");
    if (docDefaults) {
      const pPrDefault = getFirstChildByTagName(docDefaults, "pPrDefault");
      if (pPrDefault) {
        this.docDefaultPPr = getFirstChildByTagName(pPrDefault, "pPr");
      }
      const rPrDefault = getFirstChildByTagName(docDefaults, "rPrDefault");
      if (rPrDefault) {
        this.docDefaultRPr = getFirstChildByTagName(rPrDefault, "rPr");
      }
    }

    const styleNodes = getChildElementsByTagName(root, "style");
    for (const styleEl of styleNodes) {
      const styleId = getWAttr(styleEl, "styleId");
      if (!styleId) continue;
      const type = getWAttr(styleEl, "type") || undefined;
      const isDefault = getWAttr(styleEl, "default") === "1";
      const nameEl = getFirstChildByTagName(styleEl, "name");
      const name = nameEl ? getWAttr(nameEl, "val") || undefined : undefined;
      const basedOnEl = getFirstChildByTagName(styleEl, "basedOn");
      const basedOn = basedOnEl ? getWAttr(basedOnEl, "val") || undefined : undefined;
      const pPr = getFirstChildByTagName(styleEl, "pPr");
      const rPr = getFirstChildByTagName(styleEl, "rPr");

      if (type === "paragraph" && isDefault) {
        this.defaultParagraphStyleId = styleId;
      }

      this.stylesMap.set(styleId, {
        styleId,
        name,
        type,
        basedOn,
        isDefault,
        pPr,
        rPr,
      });
    }
  }

  public getStyleById(styleId: string): RawStyleDef | undefined {
    return this.stylesMap.get(styleId);
  }

  public getAllStyles(): RawStyleDef[] {
    return Array.from(this.stylesMap.values());
  }

  public resolveParagraphFormatting(pEl: Element): ResolvedParagraphFormatting {
    const result: ResolvedParagraphFormatting = {
      run: {},
    };

    // 1. Apply docDefaults
    if (this.docDefaultPPr) {
      this.mergePPr(this.docDefaultPPr, result);
    }
    if (this.docDefaultRPr) {
      this.mergeRPr(this.docDefaultRPr, result.run);
    }

    // 2. Determine paragraph styleId
    const pPr = getFirstChildByTagName(pEl, "pPr");
    const pStyleEl = pPr ? getFirstChildByTagName(pPr, "pStyle") : null;
    const styleId =
      (pStyleEl ? getWAttr(pStyleEl, "val") : null) || this.defaultParagraphStyleId;

    if (styleId) {
      result.styleId = styleId;
      const chain = this.getStyleInheritanceChain(styleId);
      for (const s of chain) {
        if (s.name) result.styleName = s.name;
        if (s.pPr) this.mergePPr(s.pPr, result);
        if (s.rPr) this.mergeRPr(s.rPr, result.run);
      }
    }

    // 3. Apply direct pPr & pPr/rPr
    if (pPr) {
      this.mergePPr(pPr, result);
      const pRPr = getFirstChildByTagName(pPr, "rPr");
      if (pRPr) {
        this.mergeRPr(pRPr, result.run);
      }
    }

    // 4. Inspect first non-empty run's direct rPr (and check if runs override font/size)
    const runs = getChildElementsByTagName(pEl, "r");
    for (const r of runs) {
      const t = getFirstChildByTagName(r, "t");
      if (!t || !(t.textContent || "").trim()) continue;
      const rPr = getFirstChildByTagName(r, "rPr");
      if (rPr) {
        this.mergeRPr(rPr, result.run);
      }
      break;
    }

    return result;
  }

  /**
   * Returns inheritance chain from root ancestor down to the target style.
   */
  private getStyleInheritanceChain(styleId: string): RawStyleDef[] {
    const chain: RawStyleDef[] = [];
    const visited = new Set<string>();
    let currentId: string | undefined = styleId;

    while (currentId && !visited.has(currentId)) {
      visited.add(currentId);
      const def = this.stylesMap.get(currentId);
      if (!def) break;
      chain.unshift(def);
      currentId = def.basedOn;
    }

    return chain;
  }

  private mergePPr(pPr: Element, target: ResolvedParagraphFormatting): void {
    const jcEl = getFirstChildByTagName(pPr, "jc");
    if (jcEl) {
      const val = getWAttr(jcEl, "val");
      if (val === "left" || val === "start") target.alignment = "left";
      else if (val === "center") target.alignment = "center";
      else if (val === "right" || val === "end") target.alignment = "right";
      else if (val === "both" || val === "distribute") target.alignment = "justify";
    }

    const spacingEl = getFirstChildByTagName(pPr, "spacing");
    if (spacingEl) {
      const line = getWAttr(spacingEl, "line");
      const lineRule = getWAttr(spacingEl, "lineRule") || "auto";
      if (line && lineRule === "auto") {
        const parsed = parseInt(line, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          target.lineSpacing = wLineToLineSpacing(parsed);
        }
      }
      const before = getWAttr(spacingEl, "before");
      if (before) {
        const parsed = parseInt(before, 10);
        if (!Number.isNaN(parsed)) target.spaceBeforePt = twipsToPt(parsed);
      }
      const after = getWAttr(spacingEl, "after");
      if (after) {
        const parsed = parseInt(after, 10);
        if (!Number.isNaN(parsed)) target.spaceAfterPt = twipsToPt(parsed);
      }
    }

    const indEl = getFirstChildByTagName(pPr, "ind");
    if (indEl) {
      const firstLine = getWAttr(indEl, "firstLine");
      if (firstLine) {
        const parsed = parseInt(firstLine, 10);
        if (!Number.isNaN(parsed)) target.firstLineIndentInches = twipsToInches(parsed);
      }
      const hanging = getWAttr(indEl, "hanging");
      if (hanging) {
        const parsed = parseInt(hanging, 10);
        if (!Number.isNaN(parsed)) target.hangingIndentInches = twipsToInches(parsed);
      }
    }

    const outlineLvlEl = getFirstChildByTagName(pPr, "outlineLvl");
    if (outlineLvlEl) {
      const val = getWAttr(outlineLvlEl, "val");
      if (val !== null) {
        const parsed = parseInt(val, 10);
        if (!Number.isNaN(parsed)) target.outlineLvl = parsed;
      }
    }

    const keepNextEl = getFirstChildByTagName(pPr, "keepNext");
    if (keepNextEl) {
      const val = getWAttr(keepNextEl, "val");
      target.keepNext = val !== "0" && val !== "false";
    }

    const pageBreakBeforeEl = getFirstChildByTagName(pPr, "pageBreakBefore");
    if (pageBreakBeforeEl) {
      const val = getWAttr(pageBreakBeforeEl, "val");
      target.pageBreakBefore = val !== "0" && val !== "false";
    }
  }

  private mergeRPr(rPr: Element, target: ResolvedRunFormatting): void {
    const rFontsEl = getFirstChildByTagName(rPr, "rFonts");
    if (rFontsEl) {
      const font =
        getWAttr(rFontsEl, "ascii") ||
        getWAttr(rFontsEl, "hAnsi") ||
        getWAttr(rFontsEl, "cs");
      if (font) target.fontFamily = font;
    }

    const szEl = getFirstChildByTagName(rPr, "sz");
    if (szEl) {
      const val = getWAttr(szEl, "val");
      if (val) {
        const parsed = parseInt(val, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          target.fontSizePt = halfPointsToPt(parsed);
        }
      }
    }

    const bEl = getFirstChildByTagName(rPr, "b");
    if (bEl) {
      const val = getWAttr(bEl, "val");
      target.bold = val !== "0" && val !== "false";
    }

    const iEl = getFirstChildByTagName(rPr, "i");
    if (iEl) {
      const val = getWAttr(iEl, "val");
      target.italic = val !== "0" && val !== "false";
    }

    const capsEl = getFirstChildByTagName(rPr, "caps");
    if (capsEl) {
      const val = getWAttr(capsEl, "val");
      target.caps = val !== "0" && val !== "false";
    }

    const colorEl = getFirstChildByTagName(rPr, "color");
    if (colorEl) {
      const val = getWAttr(colorEl, "val");
      if (val && val.toLowerCase() !== "auto") {
        target.colorHex = val.toUpperCase();
      }
    }
  }
}
