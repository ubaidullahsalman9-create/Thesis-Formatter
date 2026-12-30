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
import {
  getDescendantsByTagName,
  getElementText,
  getFirstChildByTagName,
  getWAttr,
} from "../src/engine/xml";
import { createValidTestPng } from "../src/lib/test-png";

beforeAll(() => {
  initPortableXmlAdapter();
});

async function buildUiucDocx(opts?: {
  marginTwips?: string;
  font?: string;
  fontSizeHalfPt?: string;
  lineW?: string;
  jc?: string;
  obsoleteRoman?: boolean;
  restartAtChapter1?: boolean;
  chapterStyle?: "Heading1" | "Heading2";
  includeCopyright?: boolean;
  includeLof?: boolean;
  includeAbstractImage?: boolean;
  includeMissingAltImage?: boolean;
}): Promise<Uint8Array> {
  const m = opts?.marginTwips ?? "1440";
  const font = opts?.font ?? "Calibri";
  const sz = opts?.fontSizeHalfPt ?? "22"; // 11 pt
  const line = opts?.lineW ?? "360"; // 1.5x
  const jc = opts?.jc ?? "left";
  const chapStyle = opts?.chapterStyle ?? "Heading2";
  const png = createValidTestPng();

  const zip = new JSZip();
  const hasImg = opts?.includeAbstractImage || opts?.includeMissingAltImage;
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${hasImg ? `<Default Extension="png" ContentType="image/png"/>` : ""}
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
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${hasImg ? `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig1.png"/>` : ""}
</Relationships>`
  );
  if (hasImg) zip.file("word/media/fig1.png", png);

  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/><w:sz w:val="${sz}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="${line}" w:lineRule="auto"/><w:jc w:val="${jc}"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:sz w:val="24"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>`
  );

  const copyrightXml = opts?.includeCopyright
    ? `<w:p><w:r><w:t>Copyright 2026 Alex Chen</w:t></w:r></w:p>`
    : "";
  const lofXml = opts?.includeLof
    ? `<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>List of Figures</w:t></w:r></w:p>`
    : "";
  const drawingXml = `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="914400" cy="457200"/><wp:docPr id="1" name="Picture 1"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId2"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;

  const prelimPgNum = opts?.obsoleteRoman
    ? `<w:pgNumType w:fmt="lowerRoman" w:start="1"/>`
    : `<w:pgNumType w:fmt="decimal"/>`;
  const mainPgNum = opts?.restartAtChapter1
    ? `<w:pgNumType w:fmt="decimal" w:start="1"/>`
    : `<w:pgNumType w:fmt="decimal"/>`;

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${copyrightXml}
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Accessible Thesis Formatting Systems</w:t></w:r></w:p>
    <w:p><w:r><w:t>by Alex Chen</w:t></w:r></w:p>
    <w:p><w:r><w:t>University of Illinois Urbana-Champaign, 2026</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Abstract</w:t></w:r></w:p>
    <w:p><w:r><w:t>This English abstract summarizes the research contribution.</w:t></w:r></w:p>
    ${opts?.includeAbstractImage ? drawingXml : ""}
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Table of Contents</w:t></w:r></w:p>
    <w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\h \\z \\t "Heading 2,1,Heading 3,2" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Chapter 1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    ${lofXml}
    <w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="720" w:footer="720" w:gutter="0"/><w:titlePg/>${prelimPgNum}</w:sectPr></w:pPr></w:p>
    ${Array.from({ length: 16 }).map(() => `<w:p><w:r><w:t>Filler context paragraph.</w:t></w:r></w:p>`).join("")}
    <w:p><w:pPr><w:pStyle w:val="${chapStyle}"/></w:pPr><w:r><w:t>Chapter 1: Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>Main body paragraph examining continuous Arabic numbering and left alignment.</w:t></w:r></w:p>
    ${opts?.includeMissingAltImage ? drawingXml : ""}
    <w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:t>1.1 Research Questions</w:t></w:r></w:p>
    <w:p><w:r><w:t>Subheading body text preserved cleanly.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="${chapStyle}"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>
    <w:p><w:r><w:t>Smith, A. (2025). Academic Standards. Illinois Press.</w:t></w:r></w:p>
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="720" w:footer="720" w:gutter="0"/>${mainPgNum}</w:sectPr>
  </w:body>
</w:document>`
  );
  return zip.generateAsync({ type: "uint8array" });
}

describe("University of Illinois Urbana-Champaign (UIUC Spring 2026) Integration", () => {
  it("validates UIUC preset metadata, public visibility, and search aliases", () => {
    const uiuc = getPresetById("uiuc");
    expect(uiuc).toBeDefined();
    expect(uiuc!.isPublic).toBe(true);
    expect(uiuc!.slug).toBe("uiuc");
    expect(UNIVERSITY_PRESETS.some((p) => p.id === "uiuc")).toBe(true);

    for (const q of ["UIUC", "U of I", "Illinois", "University of Illinois Urbana-Champaign"]) {
      expect(searchUniversityPresets(q).some((p) => p.id === "uiuc")).toBe(true);
    }
  });

  it("preserves compliant wider margins (1.25\"), 11 pt font, 1.5x spacing, left alignment, and continuous Arabic numbering", async () => {
    const uiuc = getPresetById("uiuc")!;
    const bytes = await buildUiucDocx({
      marginTwips: "1800", // 1.25 in
      font: "Georgia",
      fontSizeHalfPt: "22", // 11 pt
      lineW: "360", // 1.5x
      jc: "left",
      obsoleteRoman: false,
      restartAtChapter1: false,
      chapterStyle: "Heading2",
    });

    const pkg = await loadDocxPackage("uiuc-compliant.docx", bytes);
    const report = analyzeDocxAgainstRules(pkg, uiuc.rules, { preset: uiuc });

    expect(report.issues.find((i) => i.id === "page-margins")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-font-size")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-line-spacing")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-alignment")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "uiuc-heading-hierarchy")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "references-hanging")).toBeUndefined();

    await applyFormattingRules(pkg, uiuc.rules);
    const out = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("uiuc-compliant-after.docx", out);
    const sect = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr")[0];
    expect(getWAttr(getFirstChildByTagName(sect, "pgMar")!, "left")).toBe("1800");
  });

  it("fixes obsolete Roman numerals, Chapter 1 restart, justified text, and H1->H2 chapter mapping while flagging LOF/Abstract media/AltText", async () => {
    const uiuc = getPresetById("uiuc")!;
    const bytes = await buildUiucDocx({
      marginTwips: "1080", // 0.75 in
      fontSizeHalfPt: "18", // 9 pt
      lineW: "240", // 1.0x
      jc: "both", // full justification -> prohibited
      obsoleteRoman: true,
      restartAtChapter1: true,
      chapterStyle: "Heading1",
      includeCopyright: true,
      includeLof: true,
      includeAbstractImage: true,
      includeMissingAltImage: true,
    });

    const pkg = await loadDocxPackage("uiuc-bad.docx", bytes);
    const pre = analyzeDocxAgainstRules(pkg, uiuc.rules, { preset: uiuc });

    expect(pre.issues.find((i) => i.id === "page-margins")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-font-size")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-line-spacing")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-alignment")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "page-numbering-fields")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "uiuc-heading-hierarchy")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "uiuc-prohibited-lof-lot")?.status).toBe("requires_manual_review");
    expect(pre.issues.find((i) => i.id === "uiuc-abstract-media-footnotes")?.status).toBe("requires_manual_review");
    expect(pre.issues.find((i) => i.id === "accessibility-image-alt-text")?.status).toBe("requires_manual_review");

    const originalText = getDescendantsByTagName(pkg.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");

    await applyFormattingRules(pkg, uiuc.rules);
    const outBytes = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("uiuc-formatted.docx", outBytes);

    // Verify continuous decimal numbering without Chapter 1 start="1"
    const sectPrs = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr");
    expect(getWAttr(getFirstChildByTagName(sectPrs[0], "pgNumType")!, "fmt")).toBe("decimal");
    expect(getWAttr(getFirstChildByTagName(sectPrs[1], "pgNumType")!, "fmt")).toBe("decimal");
    expect(getWAttr(getFirstChildByTagName(sectPrs[1], "pgNumType")!, "start")).toBeNull();

    // Verify TOC preserved and text intact
    expect(reloaded.stats.hasTocField).toBe(true);
    const afterText = getDescendantsByTagName(reloaded.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");
    expect(afterText).toBe(originalText);

    // Verify post-formatting automated checks pass and formatting is idempotent
    const post = analyzeDocxAgainstRules(reloaded, uiuc.rules, { preset: uiuc });
    expect(post.summary.needsCorrectionCount).toBe(0);
    await applyFormattingRules(reloaded, uiuc.rules);
    const out2 = await exportDocxPackage(reloaded);
    const reloaded2 = await loadDocxPackage("uiuc-idempotent.docx", out2);
    expect(analyzeDocxAgainstRules(reloaded2, uiuc.rules, { preset: uiuc }).summary.needsCorrectionCount).toBe(0);
  });
});
