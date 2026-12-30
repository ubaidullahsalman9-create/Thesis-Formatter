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
import { getDescendantsByTagName, getElementText } from "../src/engine/xml";
import { createValidTestPng } from "../src/lib/test-png";

const VALID_TEST_PNG_BYTES = createValidTestPng();

beforeAll(() => {
  initPortableXmlAdapter();
});

async function buildPennStateTestDocx(opts?: {
  pageW?: string;
  pageH?: string;
  marginT?: string;
  marginB?: string;
  marginL?: string;
  marginR?: string;
  font?: string;
  fontSizeHalfPt?: string;
  lineW?: string;
  jc?: string;
  includeCommittee?: boolean;
  includeProhibitedCommitteeTitle?: boolean;
  includeVita?: boolean;
  includeMediaAndEquation?: boolean;
  includeHeaderRef?: boolean;
}): Promise<Uint8Array> {
  const pageW = opts?.pageW ?? "12240";
  const pageH = opts?.pageH ?? "15840";
  const mT = opts?.marginT ?? "1440";
  const mB = opts?.marginB ?? "1440";
  const mL = opts?.marginL ?? "1440";
  const mR = opts?.marginR ?? "1440";
  const font = opts?.font ?? "Times New Roman";
  const sz = opts?.fontSizeHalfPt ?? "22"; // 11 pt
  const line = opts?.lineW ?? "480"; // 2.0x
  const jc = opts?.jc ?? "left";
  const includeCommittee = opts?.includeCommittee ?? true;
  const includeVita = opts?.includeVita ?? true;

  const zip = new JSZip();
  const extraContentTypes = opts?.includeMediaAndEquation
    ? `<Default Extension="png" ContentType="image/png"/>`
    : "";
  const headerContentType = opts?.includeHeaderRef
    ? `<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>`
    : "";

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${extraContentTypes}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  ${headerContentType}
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  const mediaRel = opts?.includeMediaAndEquation
    ? `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/figure1.png"/>`
    : "";
  const headerRel = opts?.includeHeaderRef
    ? `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>`
    : "";

  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${mediaRel}
  ${headerRel}
</Relationships>`
  );

  if (opts?.includeMediaAndEquation) {
    zip.file("word/media/figure1.png", VALID_TEST_PNG_BYTES);
  }
  if (opts?.includeHeaderRef) {
    zip.file(
      "word/header1.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:r><w:t>1</w:t></w:r></w:p>
</w:hdr>`
    );
  }

  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/><w:sz w:val="${sz}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="${line}" w:lineRule="auto"/><w:ind w:firstLine="720"/><w:jc w:val="${jc}"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>`
  );

  const committeeBlock = includeCommittee
    ? `<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Committee Page</w:t></w:r></w:p>
       <w:p><w:r><w:t>${
         opts?.includeProhibitedCommitteeTitle
           ? "Dr. Jane Doe, Ph.D., Professor of Computer Science"
           : "Jane Doe, Professor of Computer Science, Dissertation Advisor"
       }</w:t></w:r></w:p>`
    : "";

  const mediaBlock = opts?.includeMediaAndEquation
    ? `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="914400" cy="457200"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId2"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>
       <w:p><m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><m:r><m:t>E=mc^2</m:t></m:r></m:oMath></w:p>
       <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Metric</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Value</w:t></w:r></w:p></w:tc></w:tr></w:tbl>`
    : "";

  const vitaBlock = includeVita
    ? `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Vita</w:t></w:r></w:p>
       <w:p><w:r><w:t>Education and academic background summary.</w:t></w:r></w:p>`
    : "";

  const headerRefXml = opts?.includeHeaderRef
    ? `<w:headerReference w:type="default" r:id="rId3"/>`
    : "";

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>A STUDY OF COMPUTATIONAL METHODS</w:t></w:r></w:p>
    <w:p><w:r><w:t>by Alex Morgan</w:t></w:r></w:p>
    <w:p><w:r><w:t>The Pennsylvania State University</w:t></w:r></w:p>
    <w:p><w:r><w:t>J. Jeffrey and Ann Marie Fox Graduate School</w:t></w:r></w:p>
    <w:p><w:r><w:t>Doctor of Philosophy, Computer Science, May 2027</w:t></w:r></w:p>
    ${committeeBlock}
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Abstract</w:t></w:r></w:p>
    <w:p><w:r><w:t>This abstract summarizes the research contribution.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Table of Contents</w:t></w:r></w:p>
    <w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Chapter 1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    <w:p><w:pPr><w:sectPr>${headerRefXml}<w:pgSz w:w="${pageW}" w:h="${pageH}"/><w:pgMar w:top="${mT}" w:right="${mR}" w:bottom="${mB}" w:left="${mL}" w:header="720" w:footer="720" w:gutter="0"/><w:titlePg/><w:pgNumType w:fmt="lowerRoman" w:start="1"/></w:sectPr></w:pPr></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Chapter 1: Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>Main body paragraph examining graduate formatting accuracy and layout preservation.</w:t></w:r></w:p>
    ${mediaBlock}
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>
    <w:p><w:r><w:t>Smith, J. (2025). Academic Document Structure. University Press.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Appendix A: Supplementary Data</w:t></w:r></w:p>
    <w:p><w:r><w:t>Additional experimental data tables.</w:t></w:r></w:p>
    ${vitaBlock}
    <w:sectPr>
      ${headerRefXml}
      <w:pgSz w:w="${pageW}" w:h="${pageH}"/>
      <w:pgMar w:top="${mT}" w:right="${mR}" w:bottom="${mB}" w:left="${mL}" w:header="720" w:footer="720" w:gutter="0"/>
      <w:pgNumType w:fmt="decimal" w:start="1"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );

  return zip.generateAsync({ type: "uint8array" });
}

describe("Penn State University (Fox Graduate School) Integration", () => {
  it("validates Penn State preset metadata, public visibility, and search aliases", () => {
    const psu = getPresetById("penn-state");
    expect(psu).toBeDefined();
    expect(psu!.isPublic).toBe(true);
    expect(psu!.slug).toBe("penn-state");
    expect(psu!.universityName).toBe("The Pennsylvania State University");
    expect(UNIVERSITY_PRESETS.some((p) => p.id === "penn-state")).toBe(true);

    expect(searchUniversityPresets("Penn State").some((p) => p.id === "penn-state")).toBe(true);
    expect(searchUniversityPresets("PennState").some((p) => p.id === "penn-state")).toBe(true);
    expect(searchUniversityPresets("PSU").some((p) => p.id === "penn-state")).toBe(true);
    expect(searchUniversityPresets("Fox Graduate School").some((p) => p.id === "penn-state")).toBe(true);
  });

  it("accepts permitted Penn State margins (0.75\", 1.0\", 1.5\" left), fonts (Georgia 10 pt), and line spacings (1.0x, 1.5x)", async () => {
    const psu = getPresetById("penn-state")!;
    const compliantBytes = await buildPennStateTestDocx({
      marginT: "1080", // 0.75 in
      marginB: "1080",
      marginL: "2160", // 1.50 in binding margin
      marginR: "1080",
      font: "Georgia",
      fontSizeHalfPt: "20", // 10 pt
      lineW: "360", // 1.5x
      includeHeaderRef: true,
    });
    const pkg = await loadDocxPackage("psu-compliant.docx", compliantBytes);
    const report = analyzeDocxAgainstRules(pkg, psu.rules, { preset: psu });

    const marginIssue = report.issues.find((i) => i.id === "page-margins");
    const fontIssue = report.issues.find((i) => i.id === "body-font-family");
    const sizeIssue = report.issues.find((i) => i.id === "body-font-size");
    const lineIssue = report.issues.find((i) => i.id === "body-line-spacing");

    expect(marginIssue?.status).toBe("passed");
    expect(fontIssue?.status).toBe("passed");
    expect(sizeIssue?.status).toBe("passed");
    expect(lineIssue?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "page-numbering-fields")?.status).toBe("passed");
    // Reference hanging indent is NOT enforced by default for Penn State
    expect(report.issues.find((i) => i.id === "references-hanging")).toBeUndefined();

    // Formatting a compliant document must preserve its 0.75"/1.5" margins, 10 pt font, 1.5x spacing, and existing header/footer numbering
    await applyFormattingRules(pkg, psu.rules);
    const outCompliant = await exportDocxPackage(pkg);
    const pkgAfter = await loadDocxPackage("psu-compliant-after.docx", outCompliant);
    const sect = getDescendantsByTagName(pkgAfter.documentXmlDoc, "sectPr")[0];
    const pgMar = sect.getElementsByTagName("w:pgMar")[0];
    expect(pgMar.getAttribute("w:left")).toBe("2160"); // preserved 1.5 in left binding margin
    expect(pgMar.getAttribute("w:top")).toBe("1080"); // preserved 0.75 in top margin
    const afterReport = analyzeDocxAgainstRules(pkgAfter, psu.rules, { preset: psu });
    expect(afterReport.issues.find((i) => i.id === "body-font-size")?.status).toBe("passed");
    expect(afterReport.issues.find((i) => i.id === "body-line-spacing")?.status).toBe("passed");
  });

  it("supports all four permitted Penn State page-number positions without forcing header-right", async () => {
    const psu = getPresetById("penn-state")!;
    for (const pos of ["header-right", "header-center", "footer-right", "footer-center"] as const) {
      const customRules = structuredClone(psu.rules);
      customRules.pageNumbering.position = pos;
      const bytes = await buildPennStateTestDocx({ includeHeaderRef: false });
      const pkg = await loadDocxPackage(`psu-${pos}.docx`, bytes);
      await applyFormattingRules(pkg, customRules);
      const out = await exportDocxPackage(pkg);
      const reloaded = await loadDocxPackage(`psu-${pos}-out.docx`, out);
      const isHeader = pos.startsWith("header-");
      const partName = isHeader ? "word/header_main.xml" : "word/footer_main.xml";
      const partXml = await reloaded.zip.file(partName)?.async("string");
      expect(partXml).toContain("PAGE");
      expect(partXml).toContain(pos.endsWith("right") ? 'w:val="right"' : 'w:val="center"');
      const rpt = analyzeDocxAgainstRules(reloaded, psu.rules, { preset: psu });
      expect(rpt.issues.find((i) => i.id === "page-numbering-fields")?.status).toBe("passed");
    }
  });

  it("detects missing Committee Page, prohibited committee titles, and missing mandatory doctoral Vita", async () => {
    const psu = getPresetById("penn-state")!;
    const doctoralRules = structuredClone(psu.rules);
    doctoralRules.preliminaryPages!.requireVita = true;

    const missingBytes = await buildPennStateTestDocx({
      includeCommittee: false,
      includeVita: false,
    });
    const pkgMissing = await loadDocxPackage("psu-missing.docx", missingBytes);
    const reportMissing = analyzeDocxAgainstRules(pkgMissing, doctoralRules, { preset: psu });

    expect(reportMissing.issues.find((i) => i.id === "prelim-committee_page")?.status).toBe(
      "requires_manual_review"
    );
    expect(reportMissing.issues.find((i) => i.id === "prelim-vita")?.status).toBe(
      "requires_manual_review"
    );

    const badCommitteeBytes = await buildPennStateTestDocx({
      includeCommittee: true,
      includeProhibitedCommitteeTitle: true,
      includeVita: true,
    });
    const pkgBadComm = await loadDocxPackage("psu-bad-committee.docx", badCommitteeBytes);
    const reportBadComm = analyzeDocxAgainstRules(pkgBadComm, doctoralRules, { preset: psu });
    expect(reportBadComm.issues.find((i) => i.id === "committee-page-review")?.status).toBe(
      "requires_manual_review"
    );
  });

  it("formats an out-of-spec manuscript, installs header-right PAGE fields, preserves media/equations/TOC, and is idempotent", async () => {
    const psu = getPresetById("penn-state")!;
    const doctoralRules = structuredClone(psu.rules);
    doctoralRules.preliminaryPages!.requireVita = true;

    const badBytes = await buildPennStateTestDocx({
      pageW: "11906", // A4
      pageH: "16838",
      marginT: "720", // 0.5 in
      marginB: "720",
      marginL: "720",
      marginR: "720",
      font: "Courier New",
      fontSizeHalfPt: "16", // 8 pt
      lineW: "240", // 1.0x (permitted, should not fail!)
      includeMediaAndEquation: true,
      includeHeaderRef: false,
    });

    const pkg1 = await loadDocxPackage("psu-bad.docx", badBytes);
    const preReport = analyzeDocxAgainstRules(pkg1, doctoralRules, { preset: psu });
    expect(preReport.issues.find((i) => i.id === "page-dimensions")?.status).toBe("needs_correction");
    expect(preReport.issues.find((i) => i.id === "page-margins")?.status).toBe("needs_correction");
    expect(preReport.issues.find((i) => i.id === "body-font-size")?.status).toBe("needs_correction");
    expect(preReport.issues.find((i) => i.id === "page-numbering-fields")?.status).toBe(
      "needs_correction"
    );

    const originalText = getDescendantsByTagName(pkg1.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");

    await applyFormattingRules(pkg1, doctoralRules);
    const out1 = await exportDocxPackage(pkg1);

    // Reload formatted DOCX and verify
    const pkg2 = await loadDocxPackage("psu-formatted.docx", out1);
    const postReport = analyzeDocxAgainstRules(pkg2, doctoralRules, { preset: psu });
    expect(postReport.summary.needsCorrectionCount).toBe(0);

    // Verify image bytes preserved byte-for-byte
    const outImg = await pkg2.zip.file("word/media/figure1.png")?.async("uint8array");
    expect(outImg).toEqual(VALID_TEST_PNG_BYTES);

    // Verify equation, table, TOC, and text preserved
    const outDocXml = await pkg2.zip.file("word/document.xml")?.async("string");
    expect(outDocXml).toContain("m:oMath");
    expect(getDescendantsByTagName(pkg2.documentXmlDoc, "tbl").length).toBe(1);
    expect(pkg2.stats.hasTocField).toBe(true);
    const formattedText = getDescendantsByTagName(pkg2.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");
    expect(formattedText).toBe(originalText);

    // Verify header-right PAGE field installed
    const headerPrelim = await pkg2.zip.file("word/header_prelim.xml")?.async("string");
    const headerMain = await pkg2.zip.file("word/header_main.xml")?.async("string");
    expect(headerPrelim).toContain("PAGE");
    expect(headerMain).toContain("PAGE");

    // Idempotency check
    await applyFormattingRules(pkg2, doctoralRules);
    const out2 = await exportDocxPackage(pkg2);
    const pkg3 = await loadDocxPackage("psu-idempotent.docx", out2);
    const thirdReport = analyzeDocxAgainstRules(pkg3, doctoralRules, { preset: psu });
    expect(thirdReport.summary.needsCorrectionCount).toBe(0);
  });
});
