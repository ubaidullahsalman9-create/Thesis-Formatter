import { describe, it, expect, beforeAll } from "vitest";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage } from "../src/engine/docx-package";
import { applyFormattingRules } from "../src/engine/formatter";
import { UNIVERSITY_PRESETS, getPresetById } from "../src/engine/presets";
import { generateRealistic10kThesisDocx } from "../src/lib/realistic-thesis-10k";
import {
  getDescendantsByTagName,
  getElementText,
  getFirstChildByTagName,
  getWAttr,
} from "../src/engine/xml";
import { detectMissingTitlePageFields } from "../src/engine/title-page";
import { classifyDocumentParagraphs } from "../src/engine/structure-detector";
import { StyleResolver } from "../src/engine/style-resolver";
import { createValidTestPng } from "../src/lib/test-png";

beforeAll(() => {
  initPortableXmlAdapter();
});

describe("10,000+ Word Realistic Thesis & Open XML Structural Regression Tests", () => {
  it("generates a 10,000+ word thesis with TOC, LOF, LOT, equations, images, tables, footnotes, hyperlinks, references, and appendices", async () => {
    const bytes = await generateRealistic10kThesisDocx();
    const pkg = await loadDocxPackage("realistic-10k.docx", bytes);

    expect(pkg.stats.wordCount).toBeGreaterThanOrEqual(10000);
    expect(pkg.stats.sectionCount).toBe(2);
    expect(pkg.stats.hasTocField).toBe(true);
    expect(pkg.stats.hasListOfFiguresField).toBe(true);
    expect(pkg.stats.hasListOfTablesField).toBe(true);
    expect(pkg.stats.equationCount).toBe(1);
    expect(pkg.stats.tableCount).toBe(1);
    expect(pkg.stats.footnoteCount).toBe(1);
    expect(pkg.stats.hyperlinkCount).toBe(1);
    expect(pkg.stats.imageCount).toBeGreaterThanOrEqual(1);
  });

  it("installs real Word PAGE fields, footer relationships, Content_Types, titlePg, and section pgNumType across all 8 US presets", async () => {
    const originalBytes = await generateRealistic10kThesisDocx();
    const usPresets = UNIVERSITY_PRESETS.filter((p) => p.country === "United States");
    expect(usPresets.length).toBe(12);

    for (const preset of usPresets) {
      const pkg = await loadDocxPackage("realistic-10k.docx", originalBytes);
      const exec = await applyFormattingRules(pkg, preset.rules);
      const outBytes = await exportDocxPackage(pkg);
      const reloaded = await loadDocxPackage(`out-${preset.id}.docx`, outBytes);

      const useHeader = preset.rules.pageNumbering.position === "header-right";
      const partPrelimName = useHeader ? "header_prelim.xml" : "footer_prelim.xml";
      const partMainName = useHeader ? "header_main.xml" : "footer_main.xml";
      const refTagName = useHeader ? "headerReference" : "footerReference";

      // 1. Verify word/{footer|header}_prelim.xml & word/{footer|header}_main.xml exist and contain real PAGE field
      const partPrelim = reloaded.zip.file(`word/${partPrelimName}`);
      const partMain = reloaded.zip.file(`word/${partMainName}`);
      expect(partPrelim).not.toBeNull();
      expect(partMain).not.toBeNull();

      const partXmlStr = await partMain!.async("string");
      expect(partXmlStr).toContain("w:fldChar");
      expect(partXmlStr).toContain("PAGE");

      // 2. Verify [Content_Types].xml and word/_rels/document.xml.rels register the parts
      const ctStr = await reloaded.zip.file("[Content_Types].xml")!.async("string");
      expect(ctStr).toContain(`/word/${partPrelimName}`);
      expect(ctStr).toContain(`/word/${partMainName}`);

      const relsStr = await reloaded.zip
        .file("word/_rels/document.xml.rels")!
        .async("string");
      expect(relsStr).toContain(partPrelimName);
      expect(relsStr).toContain(partMainName);

      // 3. Verify w:sectPr has w:footerReference/w:headerReference, w:titlePg, and correct w:pgNumType
      const sectPrs = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr");
      expect(sectPrs.length).toBe(2);
      expect(getFirstChildByTagName(sectPrs[0], refTagName)).not.toBeNull();
      expect(getFirstChildByTagName(sectPrs[0], "titlePg")).not.toBeNull();
      expect(getFirstChildByTagName(sectPrs[1], refTagName)).not.toBeNull();

      const prelimFmt = getWAttr(
        getFirstChildByTagName(sectPrs[0], "pgNumType")!,
        "fmt"
      );
      const mainPgNum = getFirstChildByTagName(sectPrs[1], "pgNumType")!;
      const mainFmt = getWAttr(mainPgNum, "fmt");

      if (preset.id === "university-of-florida" || preset.id === "uiuc") {
        // UF and UIUC (Spring 2026) use continuous Arabic numbering throughout
        expect(prelimFmt).toBe("decimal");
        expect(mainFmt).toBe("decimal");
        expect(getWAttr(mainPgNum, "start")).toBeNull();
      } else {
        // UT Austin, TAMU, UMich, OSU, UCLA, Purdue, USC use Roman -> Arabic starting at 1
        expect(prelimFmt).toBe("lowerRoman");
        expect(mainFmt).toBe("decimal");
        expect(getWAttr(mainPgNum, "start")).toBe("1");
      }

      // 4. Verify Michigan 2.0" (2880 twips) title-page top margin on section 0 & 72pt (1440 twips) chapter-opening H1 spacing
      if (preset.id === "university-of-michigan") {
        const mar0 = getFirstChildByTagName(sectPrs[0], "pgMar")!;
        const mar1 = getFirstChildByTagName(sectPrs[1], "pgMar")!;
        expect(getWAttr(mar0, "top")).toBe("2880"); // 2.0"
        expect(getWAttr(mar1, "top")).toBe("1440"); // 1.0"
        const h1 = getDescendantsByTagName(reloaded.documentXmlDoc, "p").find((p) =>
          getElementText(p).includes("Chapter 1:")
        )!;
        const h1Spacing = getFirstChildByTagName(getFirstChildByTagName(h1, "pPr")!, "spacing")!;
        expect(getWAttr(h1Spacing, "before")).toBe("1440"); // 72 pt extra top spacing
      }

      // 4b. Verify Florida H1 w:caps="1" and w:b="0"
      if (preset.id === "university-of-florida") {
        const h1 = getDescendantsByTagName(reloaded.documentXmlDoc, "p").find((p) =>
          getElementText(p).includes("Chapter 1:")
        )!;
        const h1RPr = getFirstChildByTagName(getFirstChildByTagName(h1, "pPr")!, "rPr")!;
        expect(getWAttr(getFirstChildByTagName(h1RPr, "caps")!, "val")).toBe("1");
        expect(getWAttr(getFirstChildByTagName(h1RPr, "b")!, "val")).toBe("0");
      }

      // 4c. Verify USC List of Tables appears before List of Figures in preliminaryOrder
      if (preset.id === "usc") {
        const order = preset.rules.preliminaryPages?.preliminaryOrder || [];
        const lotIdx = order.findIndex((s) => s.includes("List of Tables"));
        const lofIdx = order.findIndex((s) => s.includes("List of Figures"));
        expect(lotIdx).toBeGreaterThan(-1);
        expect(lofIdx).toBeGreaterThan(lotIdx);
      }

      // 5. Verify TOC/LOF/LOT warning explicitly instructs Word field update
      expect(
        exec.warnings.some((w) => w.includes("not pre-populated") && w.includes("F9"))
      ).toBe(true);

      // 6. Verify 10,000+ words, genuine valid PNG bytes, footnotes, equations, tables, and hyperlinks preserved
      expect(reloaded.stats.wordCount).toBeGreaterThanOrEqual(10000);
      const expectedPng = createValidTestPng(64, 32);
      const actualPng = await reloaded.zip.file("word/media/figure1.png")!.async("uint8array");
      expect(Buffer.from(actualPng).equals(Buffer.from(expectedPng))).toBe(true);
      expect(actualPng.slice(0, 8)).toEqual(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]));
      expect(Buffer.from(actualPng).toString("ascii")).toContain("IHDR");
      expect(Buffer.from(actualPng).toString("ascii")).toContain("IEND");
      expect(reloaded.zip.file("word/footnotes.xml")).not.toBeNull();
      expect(reloaded.stats.equationCount).toBe(1);
      expect(reloaded.stats.tableCount).toBe(1);
      expect(reloaded.stats.hyperlinkCount).toBe(1);
    }
  }, 30000);

  it("detects missing title-page fields and uses user-provided metadata without fabrication", async () => {
    const bytes = await generateRealistic10kThesisDocx();
    const pkg = await loadDocxPackage("realistic-10k.docx", bytes);
    const ut = getPresetById("ut-austin")!;

    const classified = classifyDocumentParagraphs(
      pkg.documentXmlDoc,
      new StyleResolver(pkg.stylesXmlDoc)
    );
    const audit = detectMissingTitlePageFields(classified);
    expect(audit.missingFields.length).toBe(0);

    // Now test university-specific title block insertion on Michigan
    const umich = getPresetById("university-of-michigan")!;
    const minimalPkg = await loadDocxPackage("realistic-10k.docx", bytes);
    await applyFormattingRules(minimalPkg, umich.rules, undefined, undefined, {
      thesisTitle: "Custom User Title",
      studentName: "Alex Rivera",
      university: "University of Michigan",
      supervisorOrCommittee: "Professor Jane Doe, Chair",
    });

    const allText = getDescendantsByTagName(minimalPkg.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");
    expect(allText).toContain("Custom User Title");
    expect(allText).toContain("Alex Rivera");
    expect(allText).toContain("Doctoral Committee:");
  });
});
