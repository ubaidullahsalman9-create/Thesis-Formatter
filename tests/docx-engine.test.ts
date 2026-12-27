import { describe, it, expect, beforeAll } from "vitest";
import JSZip from "jszip";
import {
  initPortableXmlAdapter,
} from "../src/engine/xml-node-adapter";
import {
  loadDocxPackage,
  exportDocxPackage,
} from "../src/engine/docx-package";
import { analyzeDocxAgainstRules } from "../src/engine/analyzer";
import { applyFormattingRules } from "../src/engine/formatter";
import { UNIVERSITY_PRESETS } from "../src/engine/presets";
import { getDescendantsByTagName, getElementText } from "../src/engine/xml";
import { createValidTestPng } from "../src/lib/test-png";

beforeAll(() => {
  initPortableXmlAdapter();
});

async function buildComplexTestDocx(): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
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
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.org/citation" TargetMode="External"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>
</Relationships>`
  );

  // Inherited styles: docDefaults -> Normal -> BodyTextCustom
  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
        <w:sz w:val="22"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr><w:spacing w:line="240" w:lineRule="auto" w:after="200"/></w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:pPr><w:jc w:val="left"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="BodyTextCustom">
    <w:name w:val="Body Text Custom"/>
    <w:basedOn w:val="Normal"/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:outlineLvl w:val="0"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="28"/></w:rPr>
  </w:style>
</w:styles>`
  );

  zip.file(
    "word/footnotes.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:id="1"><w:p><w:r><w:t>Preserved footnote text.</w:t></w:r></w:p></w:footnote>
</w:footnotes>`
  );

  // Valid 64x32 PNG bytes
  zip.file("word/media/image1.png", createValidTestPng(64, 32));

  // Document with 2 sections, headings, body with inherited style, hyperlink, footnote, equation, table, image, references
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p>
      <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
      <w:r><w:t>Chapter 1: Methodology</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:pStyle w:val="BodyTextCustom"/></w:pPr>
      <w:r><w:t>Original research text that must remain completely unchanged.</w:t></w:r>
      <w:r><w:footnoteReference w:id="1"/></w:r>
      <w:hyperlink r:id="rId2"><w:r><w:t> External Link</w:t></w:r></w:hyperlink>
    </w:p>
    <w:p>
      <m:oMath><m:r><m:t>E=mc^2</m:t></m:r></m:oMath>
    </w:p>
    <w:p>
      <w:r><w:drawing/></w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:sectPr>
          <w:pgSz w:w="12240" w:h="15840"/>
          <w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:gutter="0"/>
        </w:sectPr>
      </w:pPr>
    </w:p>
    <w:tbl>
      <w:tr>
        <w:tc><w:p><w:r><w:t>Table Cell Alpha</w:t></w:r></w:p></w:tc>
      </w:tr>
    </w:tbl>
    <w:p>
      <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
      <w:r><w:t>References</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>Smith, J. (2024). Academic Formatting Standards.</w:t></w:r>
    </w:p>
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );

  return zip.generateAsync({ type: "uint8array" });
}

describe("DOCX Formatting Engine (End-to-End)", () => {
  it("detects inherited style issues, applies corrections across multiple sections, and preserves content", async () => {
    const inputBytes = await buildComplexTestDocx();
    const rules = UNIVERSITY_PRESETS[0].rules;

    // 1. Load & validate
    const pkg = await loadDocxPackage("complex-thesis.docx", inputBytes);
    expect(pkg.stats.sectionCount).toBe(2);
    expect(pkg.stats.tableCount).toBe(1);
    expect(pkg.stats.footnoteCount).toBe(1);
    expect(pkg.stats.equationCount).toBe(1);
    expect(pkg.stats.hyperlinkCount).toBe(1);
    expect(pkg.stats.imageCount).toBeGreaterThanOrEqual(1);

    // 2. Analyze before formatting
    const preReport = analyzeDocxAgainstRules(pkg, rules);
    const preNeedsFix = preReport.issues.filter((i) => i.status === "needs_correction");
    expect(preNeedsFix.length).toBeGreaterThanOrEqual(5);

    // 3. Apply formatting
    const execResult = await applyFormattingRules(pkg, rules);
    expect(execResult.appliedCorrections.length).toBeGreaterThanOrEqual(5);

    // 4. Export valid DOCX
    const outputBytes = await exportDocxPackage(pkg);
    expect(outputBytes.byteLength).toBeGreaterThan(500);

    // 5. Re-load exported DOCX and verify all automated checks now pass
    const reloaded = await loadDocxPackage("complex-thesis-formatted.docx", outputBytes);
    const postReport = analyzeDocxAgainstRules(reloaded, rules);
    const postNeedsFix = postReport.issues.filter((i) => i.status === "needs_correction");
    expect(postNeedsFix.length).toBe(0);

    // 6. Verify original academic content, media, footnotes, tables, equations are intact
    const allText = getDescendantsByTagName(reloaded.documentXmlDoc, "p")
      .map((p) => getElementText(p))
      .join("\n");
    expect(allText).toContain("Original research text that must remain completely unchanged.");
    expect(allText).toContain("Table Cell Alpha");
    expect(allText).toContain("Smith, J. (2024). Academic Formatting Standards.");

    expect(reloaded.zip.file("word/media/image1.png")).not.toBeNull();
    expect(reloaded.zip.file("word/footnotes.xml")).not.toBeNull();
    expect(reloaded.stats.equationCount).toBe(1);
    expect(reloaded.stats.hyperlinkCount).toBe(1);
    expect(reloaded.stats.tableCount).toBe(1);
  });
});
