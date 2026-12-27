import { describe, it, expect, beforeAll } from "vitest";
import JSZip from "jszip";
import { initPortableXmlAdapter } from "../src/engine/xml-node-adapter";
import { loadDocxPackage } from "../src/engine/docx-package";
import { validateUploadedBytes } from "../src/engine/security";
import { parseGuidelineTextToRules } from "../src/engine/pdf-guidelines";

beforeAll(() => {
  initPortableXmlAdapter();
});

describe("Security & Validation", () => {
  it("rejects non-ZIP / corrupt bytes", async () => {
    const fakeBytes = new TextEncoder().encode("Not a real DOCX file");
    const res = validateUploadedBytes("fake.docx", fakeBytes);
    expect(res.valid).toBe(false);
    await expect(loadDocxPackage("fake.docx", fakeBytes)).rejects.toThrow();
  });

  it("rejects macro-enabled .docm files", () => {
    const zipMagic = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0]);
    const res = validateUploadedBytes("thesis.docm", zipMagic);
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain("Macro-enabled");
  });

  it("rejects DOCX packages missing word/document.xml", async () => {
    const zip = new JSZip();
    zip.file("[Content_Types].xml", "<Types/>");
    zip.file("_rels/.rels", "<Relationships/>");
    const bytes = await zip.generateAsync({ type: "uint8array" });
    await expect(loadDocxPackage("broken.docx", bytes)).rejects.toThrow(
      "word/document.xml"
    );
  });

  it("rejects packages containing vbaProject.bin", async () => {
    const zip = new JSZip();
    zip.file("[Content_Types].xml", "<Types/>");
    zip.file("_rels/.rels", "<Relationships/>");
    zip.file("word/document.xml", "<w:document/>");
    zip.file("word/vbaProject.bin", new Uint8Array([1, 2, 3]));
    const bytes = await zip.generateAsync({ type: "uint8array" });
    await expect(loadDocxPackage("macro-hidden.docx", bytes)).rejects.toThrow(
      "VBA macros"
    );
  });
});

describe("Deterministic PDF Guideline Parser", () => {
  it("extracts page size, font, font size, line spacing, and margins from guideline text", () => {
    const sampleText =
      "Thesis Formatting Guidelines. All submissions must use A4 paper size. " +
      "Set left margin of 1.5 inches for binding, and top margin 1.0 inches, bottom margin 1.0 inches, right margin 1.0 inches. " +
      "Use Times New Roman 12 pt font with 1.5 line spacing throughout the main text.";

    const parsed = parseGuidelineTextToRules(sampleText, 2, "guidelines.pdf");
    expect(parsed.isLikelyScanned).toBe(false);
    expect(parsed.ruleSet.page.size).toBe("A4");
    expect(parsed.ruleSet.page.margins.leftInches).toBe(1.5);
    expect(parsed.ruleSet.page.margins.topInches).toBe(1.0);
    expect(parsed.ruleSet.body.fontFamily).toBe("Times New Roman");
    expect(parsed.ruleSet.body.fontSizePt).toBe(12);
    expect(parsed.ruleSet.body.lineSpacing).toBe(1.5);
    expect(parsed.detectedRules.length).toBeGreaterThanOrEqual(5);
  });

  it("flags scanned/empty PDFs and falls back safely", () => {
    const parsed = parseGuidelineTextToRules("   ", 3, "scanned.pdf");
    expect(parsed.isLikelyScanned).toBe(true);
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });
});
