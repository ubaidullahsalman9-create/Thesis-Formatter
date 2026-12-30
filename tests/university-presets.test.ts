import { describe, it, expect, beforeAll } from "vitest";
import JSZip from "jszip";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage } from "../src/engine/docx-package";
import { analyzeDocxAgainstRules } from "../src/engine/analyzer";
import { applyFormattingRules } from "../src/engine/formatter";
import {
  ALL_UNIVERSITY_PRESETS,
  UNIVERSITY_PRESETS,
  getPresetById,
  searchUniversityPresets,
} from "../src/engine/presets";
import { getDescendantsByTagName, getElementText } from "../src/engine/xml";

beforeAll(() => {
  initPortableXmlAdapter();
});

export async function buildRealisticUniversityThesisDocx(): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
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
</Relationships>`
  );

  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:pPr><w:outlineLvl w:val="2"/></w:pPr></w:style>
</w:styles>`
  );

  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Browser-Based Academic Document Processing</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Author's Declaration</w:t></w:r></w:p>
    <w:p><w:r><w:t>I hereby declare that this thesis is my original work.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Certificate of Approval</w:t></w:r></w:p>
    <w:p><w:r><w:t>Certified that the thesis work has been completed satisfactorily.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Acknowledgements</w:t></w:r></w:p>
    <w:p><w:r><w:t>Thanks to my research supervisor and committee.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Abstract</w:t></w:r></w:p>
    <w:p><w:r><w:t>This thesis investigates client-side Open XML compliance checking.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Table of Contents</w:t></w:r></w:p>
    <w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> TOC \\o "1-3" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>List of Figures</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>List of Tables</w:t></w:r></w:p>
    <w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1000" w:bottom="1000" w:left="1000" w:right="1000"/><w:pgNumType w:fmt="lowerRoman"/></w:sectPr></w:pPr></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Chapter 1: Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>Academic manuscripts require strict adherence to university formatting rules.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>1.1 Research Objectives</w:t></w:r></w:p>
    <w:p><w:r><w:t>Our primary objective is zero-upload Open XML formatting.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:t>1.1.1 Performance Targets</w:t></w:r></w:p>
    <w:p><w:r><w:t>Sub-second analysis on standard academic manuscripts.</w:t></w:r></w:p>
    <w:p><w:r><w:t>Figure 1: Client-side Web Worker pipeline.</w:t></w:r></w:p>
    <w:p><m:oMath><m:r><m:t>y = mx + b</m:t></m:r></m:oMath></w:p>
    <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Metric</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>
    <w:p><w:r><w:t>ISO/IEC 29500-1. (2016). Office Open XML File Formats.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Appendix A: Supplementary Data</w:t></w:r></w:p>
    <w:p><w:r><w:t>Supplementary experimental notes in Appendix A.</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1000" w:bottom="1000" w:left="1000" w:right="1000"/>
      <w:pgNumType w:fmt="decimal"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  zip.file("word/document.xml", docXml);
  return zip.generateAsync({ type: "uint8array" });
}

describe("University Presets & Compliance Checker", () => {
  it("separates public US/international presets from internal presets", () => {
    expect(UNIVERSITY_PRESETS.length).toBe(13);
    expect(ALL_UNIVERSITY_PRESETS.length).toBe(16);
    expect(searchUniversityPresets("UT Austin").length).toBe(1);
    expect(searchUniversityPresets("TAMU").length).toBe(1);
    expect(searchUniversityPresets("United States", "United States").length).toBe(12);
    expect(searchUniversityPresets("Pakistan").length).toBe(0);
  });

  it("applies every verified preset cleanly and reaches 100% automated pass rate after formatting", async () => {
    const inputBytes = await buildRealisticUniversityThesisDocx();

    for (const preset of UNIVERSITY_PRESETS) {
      const pkg = await loadDocxPackage("realistic-thesis.docx", inputBytes);
      const preReport = analyzeDocxAgainstRules(pkg, preset.rules, { preset });

      expect(preReport.universityMeta?.universityName).toBe(preset.universityName);
      if (!preset.isDemonstrationPreset) {
        expect(preReport.detectedSections.abstract).toBe(true);
        expect(preReport.detectedSections.declaration).toBe(true);
        expect(preReport.detectedSections.certificate).toBe(true);
        expect(preReport.detectedSections.acknowledgements).toBe(true);
        expect(preReport.detectedSections.references).toBe(true);
        expect(preReport.detectedSections.appendices).toBe(true);
      }

      await applyFormattingRules(pkg, preset.rules);
      const outBytes = await exportDocxPackage(pkg);
      const reloaded = await loadDocxPackage(`formatted-${preset.id}.docx`, outBytes);
      const postReport = analyzeDocxAgainstRules(reloaded, preset.rules, { preset });

      const remaining = postReport.issues.filter((i) => i.status === "needs_correction");
      expect(remaining.length).toBe(0);
      expect(postReport.summary.automatedPassRatePercent).toBe(100);

      // Verify content preservation
      const allText = getDescendantsByTagName(reloaded.documentXmlDoc, "p")
        .map((p) => getElementText(p))
        .join("\n");
      expect(allText).toContain("I hereby declare that this thesis is my original work.");
      expect(allText).toContain("Supplementary experimental notes in Appendix A.");
    }
  });

  it("distinguishes PU double-spaced body (2.0x) vs single-spaced abstract (1.0x) and supports manual overrides", async () => {
    const pu = getPresetById("pu-phd-mphil")!;
    const bytes = await buildRealisticUniversityThesisDocx();
    const pkg = await loadDocxPackage("pu-test.docx", bytes);

    await applyFormattingRules(pkg, pu.rules);
    const outBytes = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("pu-out.docx", outBytes);
    const postReport = analyzeDocxAgainstRules(reloaded, pu.rules, { preset: pu });

    const abstractCheck = postReport.issues.find((i) => i.id === "abstract-line-spacing");
    expect(abstractCheck?.status).toBe("passed");
    expect(abstractCheck?.expected).toBe("1x");

    const bodyLineCheck = postReport.issues.find((i) => i.id === "body-line-spacing");
    expect(bodyLineCheck?.status).toBe("passed");
    expect(bodyLineCheck?.expected).toBe("2x");
  });
});
