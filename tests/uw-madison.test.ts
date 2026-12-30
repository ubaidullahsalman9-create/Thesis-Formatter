import { describe, it, expect, beforeAll } from "vitest";
import JSZip from "jszip";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage } from "../src/engine/docx-package";
import { analyzeDocxAgainstRules } from "../src/engine/analyzer";
import { applyFormattingRules } from "../src/engine/formatter";
import {
  getPresetById,
  searchUniversityPresets,
  UNIVERSITY_PRESETS,
} from "../src/engine/presets";
import { getDescendantsByTagName, getElementText, getFirstChildByTagName, getWAttr } from "../src/engine/xml";
import { createValidTestPng } from "../src/lib/test-png";

beforeAll(() => {
  initPortableXmlAdapter();
});

async function buildUwTestDocx(opts?: {
  marginTwips?: string;
  font?: string;
  fontSizeHalfPt?: string;
  lineW?: string;
  includeCopyright?: boolean;
  includeDefenseCommittee?: boolean;
  includeLandscape?: boolean;
  includeImageWithoutAlt?: boolean;
  includeFootnotesAndEquations?: boolean;
}): Promise<Uint8Array> {
  const m = opts?.marginTwips ?? "1440";
  const font = opts?.font ?? "Georgia";
  const sz = opts?.fontSizeHalfPt ?? "24"; // 12 pt
  const line = opts?.lineW ?? "480"; // 2.0x
  const png = createValidTestPng();

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${opts?.includeImageWithoutAlt ? `<Default Extension="png" ContentType="image/png"/>` : ""}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );
  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${opts?.includeImageWithoutAlt ? `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig1.png"/>` : ""}
</Relationships>`
  );
  if (opts?.includeImageWithoutAlt) {
    zip.file("word/media/fig1.png", png);
  }
  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/><w:sz w:val="${sz}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="${line}" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
</w:styles>`
  );

  const copyrightXml = opts?.includeCopyright
    ? `<w:p><w:r><w:t>© Copyright by Alex Rivera 2027</w:t></w:r></w:p><w:p><w:r><w:t>All Rights Reserved</w:t></w:r></w:p>`
    : "";
  const defenseXml = opts?.includeDefenseCommittee
    ? `<w:p><w:r><w:t>Date of final oral examination: 04/15/2027</w:t></w:r></w:p>
       <w:p><w:r><w:t>The dissertation is approved by the following members of the Final Oral Committee: Dr. A. Smith, Professor, Computer Sciences</w:t></w:r></w:p>`
    : "";
  const landscapeXml = opts?.includeLandscape
    ? `<w:p><w:pPr><w:sectPr><w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:pPr></w:p>`
    : "";
  const imageXml = opts?.includeImageWithoutAlt
    ? `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="914400" cy="457200"/><wp:docPr id="1" name="Picture 1"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId2"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
    : "";
  const eqXml = opts?.includeFootnotesAndEquations
    ? `<w:p><m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><m:r><m:t>a^2+b^2=c^2</m:t></m:r></m:oMath></w:p>`
    : "";

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Structured Formatting in Graduate Theses</w:t></w:r></w:p>
    <w:p><w:r><w:t>by Alex Rivera</w:t></w:r></w:p>
    <w:p><w:r><w:t>UNIVERSITY OF WISCONSIN–MADISON</w:t></w:r></w:p>
    <w:p><w:r><w:t>2027</w:t></w:r></w:p>
    ${defenseXml}
    ${copyrightXml}
    <w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="1440" w:footer="720" w:gutter="0"/></w:sectPr></w:pPr></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Table of Contents</w:t></w:r></w:p>
    <w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Chapter 1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    <w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="1440" w:footer="720" w:gutter="0"/></w:sectPr></w:pPr></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Chapter 1: Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>Main body paragraph with compliant academic formatting.</w:t></w:r></w:p>
    ${imageXml}
    ${eqXml}
    ${landscapeXml}
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>
    <w:p><w:r><w:t>Doe, J. (2025). Research Methods. Academic Press.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Appendix A: Supplementary Data</w:t></w:r></w:p>
    <w:p><w:r><w:t>Supplementary appendix text.</w:t></w:r></w:p>
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>`
  );
  return zip.generateAsync({ type: "uint8array" });
}

describe("University of Wisconsin–Madison (UW–Madison) Integration", () => {
  it("validates preset metadata, public visibility, and search aliases", () => {
    const uw = getPresetById("uw-madison");
    expect(uw).toBeDefined();
    expect(uw!.isPublic).toBe(true);
    expect(uw!.slug).toBe("uw-madison");
    expect(UNIVERSITY_PRESETS.some((p) => p.id === "uw-madison")).toBe(true);

    for (const q of ["UW Madison", "UW–Madison", "UW-Madison", "UWMadison", "Wisconsin Madison"]) {
      expect(searchUniversityPresets(q).some((p) => p.id === "uw-madison")).toBe(true);
    }
  });

  it("preserves compliant wider margins (1.5\"), larger fonts (13 pt), and landscape sections", async () => {
    const uw = getPresetById("uw-madison")!;
    const bytes = await buildUwTestDocx({
      marginTwips: "2160", // 1.5 in
      font: "Georgia",
      fontSizeHalfPt: "26", // 13 pt
      lineW: "480",
      includeLandscape: true,
    });
    const pkg = await loadDocxPackage("uw-compliant.docx", bytes);
    const report = analyzeDocxAgainstRules(pkg, uw.rules, { preset: uw });

    expect(report.issues.find((i) => i.id === "page-margins")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-font-size")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "page-dimensions")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "landscape-page-numbering")?.status).toBe(
      "requires_manual_review"
    );

    await applyFormattingRules(pkg, uw.rules);
    const out = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("uw-compliant-after.docx", out);
    const sectPrs = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr");
    // Landscape section preserved
    const landscapePgSz = getFirstChildByTagName(sectPrs[2], "pgSz")!;
    expect(getWAttr(landscapePgSz, "orient")).toBe("landscape");
    // 1.5 in margins preserved
    const pgMar = getFirstChildByTagName(sectPrs[0], "pgMar")!;
    expect(getWAttr(pgMar, "left")).toBe("2160");
  });

  it("installs upper-right PAGE fields with unnumbered title/copyright and prelim starting at Roman i", async () => {
    const uw = getPresetById("uw-madison")!;
    const bytes = await buildUwTestDocx({
      marginTwips: "1080", // 0.75 in -> needs correction to >= 1.0 in
      fontSizeHalfPt: "20", // 10 pt -> needs correction to >= 12 pt
      lineW: "240", // 1.0x -> needs correction to 2.0x
      includeCopyright: true,
      includeDefenseCommittee: true,
      includeImageWithoutAlt: true,
      includeFootnotesAndEquations: true,
    });

    const docRules = structuredClone(uw.rules);
    docRules.preliminaryPages!.requireDefenseCommitteeOnTitlePage = true;

    const pkg = await loadDocxPackage("uw-bad.docx", bytes);
    const pre = analyzeDocxAgainstRules(pkg, docRules, { preset: uw });
    expect(pre.issues.find((i) => i.id === "page-margins")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-font-size")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-line-spacing")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "title-page-defense-committee")?.status).toBe("passed");
    expect(pre.issues.find((i) => i.id === "accessibility-image-alt-text")?.status).toBe(
      "requires_manual_review"
    );
    expect(pre.issues.find((i) => i.id === "references-hanging")).toBeUndefined();

    const originalText = getDescendantsByTagName(pkg.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");

    await applyFormattingRules(pkg, docRules);
    const outBytes = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("uw-formatted.docx", outBytes);

    // Check upper-right header PAGE fields and prelim start="1" (Roman i)
    const headerMain = await reloaded.zip.file("word/header_main.xml")?.async("string");
    expect(headerMain).toContain("PAGE");
    expect(headerMain).toContain('w:val="right"');
    const sectPrs = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr");
    const prelimPgNum = getFirstChildByTagName(sectPrs[1], "pgNumType")!;
    expect(getWAttr(prelimPgNum, "fmt")).toBe("lowerRoman");
    expect(getWAttr(prelimPgNum, "start")).toBe("1");

    // Verify image bytes, equation, TOC, and text preserved
    expect(reloaded.stats.hasTocField).toBe(true);
    const docXmlStr = await reloaded.zip.file("word/document.xml")?.async("string");
    expect(docXmlStr).toContain("m:oMath");
    const outImg = await reloaded.zip.file("word/media/fig1.png")?.async("uint8array");
    expect(outImg).toEqual(createValidTestPng());
    const afterText = getDescendantsByTagName(reloaded.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");
    expect(afterText).toBe(originalText);

    // Idempotency
    await applyFormattingRules(reloaded, docRules);
    const out2 = await exportDocxPackage(reloaded);
    const reloaded2 = await loadDocxPackage("uw-idempotent.docx", out2);
    const post2 = analyzeDocxAgainstRules(reloaded2, docRules, { preset: uw });
    expect(post2.summary.needsCorrectionCount).toBe(0);
  });
});
