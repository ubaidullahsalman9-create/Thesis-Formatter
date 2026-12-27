import { describe, it, expect, beforeAll } from "vitest";
import JSZip from "jszip";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage } from "../src/engine/docx-package";
import { analyzeDocxAgainstRules } from "../src/engine/analyzer";
import { applyFormattingRules } from "../src/engine/formatter";
import { buildDocumentPreview } from "../src/engine/preview";
import { UNIVERSITY_PRESETS } from "../src/engine/presets";
import {
  getChildElementsByTagName,
  getDescendantsByTagName,
  getElementText,
  getFirstChildByTagName,
} from "../src/engine/xml";

beforeAll(() => {
  initPortableXmlAdapter();
});

async function generateSyntheticThesisDocx(paragraphCount: number): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
  <Override PartName="/word/endnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.endnotes+xml"/>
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
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/endnotes" Target="endnotes.xml"/>
</Relationships>`
  );

  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="240" w:lineRule="auto" w:after="160"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:pPr><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:i/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>`
  );

  zip.file(
    "word/footnotes.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:id="1"><w:p><w:r><w:t>Footnote preserved verbatim.</w:t></w:r></w:p></w:footnote>
</w:footnotes>`
  );

  zip.file(
    "word/endnotes.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:endnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:endnote w:id="1"><w:p><w:r><w:t>Endnote preserved verbatim.</w:t></w:r></w:p></w:endnote>
</w:endnotes>`
  );

  const chunks: string[] = [];
  // Front matter with Roman page numbering + TOC field
  chunks.push(`<w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> TOC \\o "1-3" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`);
  chunks.push(`<w:p><w:pPr><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1000" w:bottom="1000" w:left="1000" w:right="1000"/><w:pgNumType w:fmt="lowerRoman"/></w:sectPr></w:pPr></w:p>`);

  // Nested table
  chunks.push(`<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Outer Cell</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Nested Table Cell</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:tc></w:tr></w:tbl>`);

  // List item with w:numPr
  chunks.push(`<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:ind w:left="720" w:hanging="360"/></w:pPr><w:r><w:t>List item with preserved indentation.</w:t></w:r></w:p>`);

  // XSS test text in paragraph
  chunks.push(`<w:p><w:r><w:t>Unsafe &lt;script&gt;alert('xss')&lt;/script&gt; academic text.</w:t></w:r></w:p>`);

  for (let i = 0; i < paragraphCount; i++) {
    if (i % 50 === 0) {
      chunks.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Chapter ${i / 50 + 1}</w:t></w:r></w:p>`);
    } else if (i % 15 === 0) {
      chunks.push(`<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Section ${i}</w:t></w:r></w:p>`);
    } else {
      chunks.push(`<w:p><w:r><w:t>Academic body paragraph ${i} discussing empirical methodology and Open XML preservation.</w:t></w:r></w:p>`);
    }
  }

  // References
  chunks.push(`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>`);
  chunks.push(`<w:p><w:r><w:t>Doe, J. (2025). Large-Scale Document Processing.</w:t></w:r></w:p>`);

  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    ${chunks.join("\n")}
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

describe("Comprehensive QA & Open XML Integrity", () => {
  it("preserves nested tables, list indentation, TOC, Roman/Arabic pgNumType, and enforces OOXML child order", async () => {
    const bytes = await generateSyntheticThesisDocx(20);
    const pkg = await loadDocxPackage("qa-complex.docx", bytes);
    const rules = UNIVERSITY_PRESETS[0].rules;

    expect(pkg.stats.hasTocField).toBe(true);
    expect(pkg.stats.tableCount).toBe(2); // outer + nested

    await applyFormattingRules(pkg, rules);

    // Check OOXML child order in w:pPr (w:rPr must be after spacing, ind, jc)
    const paragraphs = getDescendantsByTagName(pkg.documentXmlDoc, "p");
    for (const p of paragraphs) {
      const pPr = getFirstChildByTagName(p, "pPr");
      if (!pPr) continue;
      const children = getChildElementsByTagName(pPr, "rPr");
      if (children.length > 0) {
        const lastEl = pPr.lastChild as Element;
        const lastLocal = lastEl.localName || lastEl.nodeName.split(":").pop();
        expect(["rPr", "sectPr"]).toContain(lastLocal);
      }
    }

    // Verify list item w:ind hanging="360" was NOT clobbered
    const listPara = paragraphs.find((p) =>
      getElementText(p).includes("List item with preserved indentation.")
    );
    expect(listPara).toBeDefined();
    const listInd = getFirstChildByTagName(getFirstChildByTagName(listPara!, "pPr")!, "ind");
    expect(listInd?.getAttribute("w:hanging")).toBe("360");

    // Verify Roman & Arabic pgNumType preserved across sections
    const sectPrs = getDescendantsByTagName(pkg.documentXmlDoc, "sectPr");
    expect(sectPrs.length).toBe(2);
    expect(getFirstChildByTagName(sectPrs[0], "pgNumType")?.getAttribute("w:fmt")).toBe("lowerRoman");
    expect(getFirstChildByTagName(sectPrs[1], "pgNumType")?.getAttribute("w:fmt")).toBe("decimal");

    // Verify sanitized preview escapes script tags
    const preview = buildDocumentPreview(pkg, rules);
    const xssBlock = preview.blocks.find((b) => b.text.includes("alert"));
    expect(xssBlock?.text).not.toContain("<script>");

    // Verify endnotes.xml & footnotes.xml preserved
    const outBytes = await exportDocxPackage(pkg);
    const reloaded = await loadDocxPackage("qa-complex-out.docx", outBytes);
    expect(reloaded.zip.file("word/footnotes.xml")).not.toBeNull();
    expect(reloaded.zip.file("word/endnotes.xml")).not.toBeNull();
  });

  it("is idempotent when running the same formatting rules twice", async () => {
    const bytes = await generateSyntheticThesisDocx(15);
    const rules = UNIVERSITY_PRESETS[0].rules;

    const pkg1 = await loadDocxPackage("idem.docx", bytes);
    await applyFormattingRules(pkg1, rules);
    const out1 = await exportDocxPackage(pkg1);

    const pkg2 = await loadDocxPackage("idem-2.docx", out1);
    const preReport2 = analyzeDocxAgainstRules(pkg2, rules);
    expect(preReport2.issues.filter((i) => i.status === "needs_correction").length).toBe(0);

    await applyFormattingRules(pkg2, rules);
    const out2 = await exportDocxPackage(pkg2);

    const pkg3 = await loadDocxPackage("idem-3.docx", out2);
    const postReport3 = analyzeDocxAgainstRules(pkg3, rules);
    expect(postReport3.issues.filter((i) => i.status === "needs_correction").length).toBe(0);
  });

  it("rejects XML containing DOCTYPE / ENTITY (XXE defense)", async () => {
    const zip = new JSZip();
    zip.file("[Content_Types].xml", "<Types/>");
    zip.file("_rels/.rels", "<Relationships/>");
    zip.file(
      "word/document.xml",
      `<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe "boom">]><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body/></w:document>`
    );
    const bytes = await zip.generateAsync({ type: "uint8array" });
    await expect(loadDocxPackage("xxe.docx", bytes)).rejects.toThrow("DOCTYPE/ENTITY");
  });

  it("benchmarks 50-page (~750p), 100-page (~1500p), and 200-page (~3000p) documents", async () => {
    const rules = UNIVERSITY_PRESETS[0].rules;
    const sizes = [
      { label: "50-page (~750 paragraphs)", count: 750 },
      { label: "100-page (~1500 paragraphs)", count: 1500 },
      { label: "200-page (~3000 paragraphs)", count: 3000 },
    ];

    for (const s of sizes) {
      const bytes = await generateSyntheticThesisDocx(s.count);
      const memBefore = process.memoryUsage().heapUsed;
      const t0 = performance.now();
      const pkg = await loadDocxPackage(`bench-${s.count}.docx`, bytes);
      const tLoad = performance.now();
      const report = analyzeDocxAgainstRules(pkg, rules);
      const tAnalyze = performance.now();
      await applyFormattingRules(pkg, rules);
      const tFormat = performance.now();
      const out = await exportDocxPackage(pkg);
      const tExport = performance.now();
      const memAfter = process.memoryUsage().heapUsed;
      const memDeltaMb = ((memAfter - memBefore) / (1024 * 1024)).toFixed(1);

      console.log(
        `[BENCHMARK] ${s.label}: in=${(bytes.byteLength / 1024).toFixed(1)}KB out=${(out.byteLength / 1024).toFixed(1)}KB | ` +
          `load=${(tLoad - t0).toFixed(0)}ms | analyze=${(tAnalyze - tLoad).toFixed(0)}ms | ` +
          `format=${(tFormat - tAnalyze).toFixed(0)}ms | export=${(tExport - tFormat).toFixed(0)}ms | ` +
          `total=${(tExport - t0).toFixed(0)}ms | heapDelta=${memDeltaMb}MB`
      );

      expect(report.issues.length).toBeGreaterThan(0);
      expect(out.byteLength).toBeGreaterThan(1000);

      // Verify zero content loss despite DEFLATE compression
      const reloaded = await loadDocxPackage(`reloaded-${s.count}.docx`, out);
      expect(reloaded.stats.paragraphCount).toBe(pkg.stats.paragraphCount);
      expect(reloaded.stats.wordCount).toBe(pkg.stats.wordCount);
      expect(reloaded.stats.tableCount).toBe(pkg.stats.tableCount);
    }
  }, 30000);
});
