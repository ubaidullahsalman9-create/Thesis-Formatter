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

async function buildUmnDocx(opts?: {
  marginL?: string;
  marginOther?: string;
  font?: string;
  fontSizeHalfPt?: string;
  lineW?: string;
  includeCopyright?: boolean;
  includeLandscape?: boolean;
  includeLandscapeHeaderRef?: boolean;
  includeImage?: boolean;
  includeTable?: boolean;
}): Promise<Uint8Array> {
  const mL = opts?.marginL ?? "1440";
  const mO = opts?.marginOther ?? "1440";
  const font = opts?.font ?? "Helvetica";
  const sz = opts?.fontSizeHalfPt ?? "20"; // 10 pt
  const line = opts?.lineW ?? "360"; // 1.5x
  const png = createValidTestPng();

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${opts?.includeImage ? `<Default Extension="png" ContentType="image/png"/>` : ""}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  ${opts?.includeLandscapeHeaderRef ? `<Override PartName="/word/header_land.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>` : ""}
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
  ${opts?.includeImage ? `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig1.png"/>` : ""}
  ${opts?.includeLandscapeHeaderRef ? `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header_land.xml"/>` : ""}
</Relationships>`
  );
  if (opts?.includeImage) zip.file("word/media/fig1.png", png);
  if (opts?.includeLandscapeHeaderRef) {
    zip.file("word/header_land.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>1</w:t></w:r></w:p></w:hdr>`);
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
    ? `<w:p><w:r><w:t>© Copyright by Taylor Kim 2026</w:t></w:r></w:p><w:p><w:r><w:t>All Rights Reserved</w:t></w:r></w:p>`
    : "";
  const landscapeXml = opts?.includeLandscape
    ? `<w:p><w:pPr><w:sectPr>${opts?.includeLandscapeHeaderRef ? `<w:headerReference w:type="default" r:id="rId3"/>` : ""}<w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="${mO}" w:right="${mO}" w:bottom="${mO}" w:left="${mL}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:pPr></w:p>`
    : "";
  const imgXml = opts?.includeImage
    ? `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="914400" cy="457200"/><wp:docPr id="1" name="Picture 1" descr="Chart"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId2"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
    : "";
  const tblXml = opts?.includeTable
    ? `<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Col 1</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Col 2</w:t></w:r></w:p></w:tc></w:tr></w:tbl>`
    : "";

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Distributed Academic Document Processing</w:t></w:r></w:p>
    <w:p><w:r><w:t>by Taylor Kim, University of Minnesota, 2026</w:t></w:r></w:p>
    ${copyrightXml}
    <w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${mO}" w:right="${mO}" w:bottom="${mO}" w:left="${mL}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:pPr></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Table of Contents</w:t></w:r></w:p>
    <w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Chapter 1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    <w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${mO}" w:right="${mO}" w:bottom="${mO}" w:left="${mL}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:pPr></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Chapter 1: Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>Main body text examining UMN GSSP formatting requirements.</w:t></w:r></w:p>
    ${imgXml}
    ${tblXml}
    ${landscapeXml}
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Bibliography</w:t></w:r></w:p>
    <w:p><w:r><w:t>Author, B. (2025). Graduate Formatting. Minnesota Press.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Appendix A: Data</w:t></w:r></w:p>
    <w:p><w:r><w:t>Appendix data preserved.</w:t></w:r></w:p>
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${mO}" w:right="${mO}" w:bottom="${mO}" w:left="${mL}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>`
  );
  return zip.generateAsync({ type: "uint8array" });
}

describe("University of Minnesota Twin Cities (UMN) Integration", () => {
  it("validates preset metadata, public visibility, and search aliases", () => {
    const umn = getPresetById("university-of-minnesota");
    expect(umn).toBeDefined();
    expect(umn!.isPublic).toBe(true);
    expect(umn!.slug).toBe("university-of-minnesota");
    expect(UNIVERSITY_PRESETS.some((p) => p.id === "university-of-minnesota")).toBe(true);

    for (const q of ["UMN", "U of M", "University of Minnesota", "Twin Cities", "Minnesota University"]) {
      expect(searchUniversityPresets(q).some((p) => p.id === "university-of-minnesota")).toBe(true);
    }
  });

  it("preserves recommended 1.5\" left binding margin, 10 pt font, 1.5x spacing, and non-whitelisted legible fonts", async () => {
    const umn = getPresetById("university-of-minnesota")!;
    const bytes = await buildUmnDocx({
      marginL: "2160", // 1.5 in printing margin
      marginOther: "1440", // 1.0 in
      font: "Garamond", // department font outside recommended list -> preserved via allowAnyFontFamily
      fontSizeHalfPt: "20", // 10 pt
      lineW: "360", // 1.5x
      includeImage: true,
      includeTable: true,
    });

    const pkg = await loadDocxPackage("umn-compliant.docx", bytes);
    const report = analyzeDocxAgainstRules(pkg, umn.rules, { preset: umn });

    expect(report.issues.find((i) => i.id === "page-margins")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-font-family")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-font-size")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-line-spacing")?.status).toBe("passed");
    // Recommended LOF/LOT reported as advisory manual review (not failure)
    expect(report.issues.find((i) => i.id === "umn-recommend-lof")?.status).toBe("requires_manual_review");
    expect(report.issues.find((i) => i.id === "umn-recommend-lot")?.status).toBe("requires_manual_review");
    // No forced reference hanging indent
    expect(report.issues.find((i) => i.id === "references-hanging")).toBeUndefined();

    await applyFormattingRules(pkg, umn.rules);
    const out = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("umn-compliant-after.docx", out);
    const sect0 = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr")[0];
    expect(getWAttr(getFirstChildByTagName(sect0, "pgMar")!, "left")).toBe("2160");
  });

  it("installs Roman i prelims (uncounted Title/Copyright) -> Arabic 1+ main body, flags landscape top-margin headers, and preserves content", async () => {
    const umn = getPresetById("university-of-minnesota")!;
    const bytes = await buildUmnDocx({
      marginL: "1080", // 0.75 in -> needs fix
      marginOther: "1080",
      fontSizeHalfPt: "16", // 8 pt -> needs fix
      lineW: "240", // 1.0x -> needs fix
      includeCopyright: true,
      includeLandscape: true,
      includeLandscapeHeaderRef: true,
    });

    const pkg = await loadDocxPackage("umn-bad.docx", bytes);
    const pre = analyzeDocxAgainstRules(pkg, umn.rules, { preset: umn });
    expect(pre.issues.find((i) => i.id === "page-margins")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-font-size")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "body-line-spacing")?.status).toBe("needs_correction");
    expect(pre.issues.find((i) => i.id === "landscape-page-numbering")?.title).toContain("top-margin");

    const originalText = getDescendantsByTagName(pkg.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");

    await applyFormattingRules(pkg, umn.rules);
    const out = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("umn-formatted.docx", out);

    const sectPrs = getDescendantsByTagName(reloaded.documentXmlDoc, "sectPr");
    // Section 1 (first numbered prelim) starts at Roman i
    const prelimPgNum = getFirstChildByTagName(sectPrs[1], "pgNumType")!;
    expect(getWAttr(prelimPgNum, "fmt")).toBe("lowerRoman");
    expect(getWAttr(prelimPgNum, "start")).toBe("1");
    // Last section (main body) uses Arabic starting at 1
    const mainPgNum = getFirstChildByTagName(sectPrs[sectPrs.length - 1], "pgNumType")!;
    expect(getWAttr(mainPgNum, "fmt")).toBe("decimal");
    expect(getWAttr(mainPgNum, "start")).toBe("1");

    // Landscape orientation preserved
    const landPgSz = getFirstChildByTagName(sectPrs[2], "pgSz")!;
    expect(getWAttr(landPgSz, "orient")).toBe("landscape");

    const afterText = getDescendantsByTagName(reloaded.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");
    expect(afterText).toBe(originalText);

    // Idempotency
    await applyFormattingRules(reloaded, umn.rules);
    const out2 = await exportDocxPackage(reloaded);
    const reloaded2 = await loadDocxPackage("umn-idempotent.docx", out2);
    expect(analyzeDocxAgainstRules(reloaded2, umn.rules, { preset: umn }).summary.needsCorrectionCount).toBe(0);
  });
});
