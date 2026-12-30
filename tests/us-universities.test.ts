import { describe, it, expect, beforeAll } from "vitest";
import JSZip from "jszip";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage } from "../src/engine/docx-package";
import { analyzeDocxAgainstRules } from "../src/engine/analyzer";
import { applyFormattingRules } from "../src/engine/formatter";
import { getPresetById, UNIVERSITY_PRESETS } from "../src/engine/presets";
import { getDescendantsByTagName, getElementText } from "../src/engine/xml";

beforeAll(() => {
  initPortableXmlAdapter();
});

async function buildUsThesisDocx(options?: {
  font?: string;
  fontSizeHalfPt?: string;
  lineW?: string;
  jc?: string;
  marginTwips?: string;
}): Promise<Uint8Array> {
  const font = options?.font ?? "Arial";
  const sz = options?.fontSizeHalfPt ?? "24";
  const line = options?.lineW ?? "480";
  const jc = options?.jc ?? "left";
  const mar = options?.marginTwips ?? "1440";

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
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/><w:sz w:val="${sz}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="${line}" w:lineRule="auto"/><w:ind w:firstLine="720"/><w:jc w:val="${jc}"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style>
</w:styles>`
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Chapter 1: Introduction</w:t></w:r></w:p>
    <w:p><w:r><w:t>Empirical dissertation body text preserved verbatim.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>References</w:t></w:r></w:p>
    <w:p><w:r><w:t>Smith, A. (2025). Open XML Standards.</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="${mar}" w:bottom="${mar}" w:left="${mar}" w:right="${mar}" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );
  return zip.generateAsync({ type: "uint8array" });
}

describe("US University Formatting Presets (Batch 1 & Batch 2)", () => {
  it("respects UF allowed fonts (Times New Roman or Arial) and rejects justification", async () => {
    const uf = getPresetById("university-of-florida")!;
    const bytes = await buildUsThesisDocx({ font: "Arial", jc: "both" });
    const pkg = await loadDocxPackage("uf-draft.docx", bytes);
    const report = analyzeDocxAgainstRules(pkg, uf.rules, { preset: uf });

    const fontIssue = report.issues.find((i) => i.id === "body-font-family");
    const alignIssue = report.issues.find((i) => i.id === "body-alignment");
    expect(fontIssue?.status).toBe("passed");
    expect(alignIssue?.status).toBe("needs_correction");
  });

  it("enforces UF non-bold H1, continuous Arabic preliminaryFormat, and OSU sans-serif allowance", async () => {
    const uf = getPresetById("university-of-florida")!;
    expect(uf.rules.headings.h1.bold).toBe(false);
    expect(uf.rules.pageNumbering.preliminaryFormat).toBe("decimal");

    const osu = getPresetById("ohio-state")!;
    const bytes = await buildUsThesisDocx({ font: "Arial", fontSizeHalfPt: "22" }); // 11 pt Arial
    const pkg = await loadDocxPackage("osu-arial.docx", bytes);
    const report = analyzeDocxAgainstRules(pkg, osu.rules, { preset: osu });
    expect(report.issues.find((i) => i.id === "body-font-family")?.status).toBe("passed");
    expect(report.issues.find((i) => i.id === "body-font-size")?.status).toBe("passed");

    const tamu = getPresetById("texas-am")!;
    expect(tamu.requiresOfficialTemplate).toBe(false);
  });

  it("respects TAMU margin range (1.0\" to 2.0\") without false positives", async () => {
    const tamu = getPresetById("texas-am")!;
    const bytes = await buildUsThesisDocx({ font: "Arial", marginTwips: "1800" }); // 1.25"
    const pkg = await loadDocxPackage("tamu-draft.docx", bytes);
    const report = analyzeDocxAgainstRules(pkg, tamu.rules, { preset: tamu });

    const marginIssue = report.issues.find((i) => i.id === "page-margins");
    expect(marginIssue?.status).toBe("passed");
  });

  it("formats all 8 US university presets cleanly and preserves text", async () => {
    const usPresets = UNIVERSITY_PRESETS.filter((p) => p.country === "United States");
    expect(usPresets.length).toBe(12);

    const bytes = await buildUsThesisDocx({
      font: "Calibri",
      fontSizeHalfPt: "20",
      lineW: "276",
      jc: "both",
      marginTwips: "1080",
    });

    for (const preset of usPresets) {
      const pkg = await loadDocxPackage(`draft-${preset.id}.docx`, bytes);
      await applyFormattingRules(pkg, preset.rules);
      const out = await exportDocxPackage(pkg);
      const reloaded = await loadDocxPackage(`formatted-${preset.id}.docx`, out);
      const postReport = analyzeDocxAgainstRules(reloaded, preset.rules, { preset });

      const remaining = postReport.issues.filter((i) => i.status === "needs_correction");
      expect(remaining.length).toBe(0);

      const allText = getDescendantsByTagName(reloaded.documentXmlDoc, "p")
        .map((p) => getElementText(p))
        .join("\n");
      expect(allText).toContain("Empirical dissertation body text preserved verbatim.");
    }
  });
});
