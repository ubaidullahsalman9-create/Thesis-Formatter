import JSZip from "jszip";
import { parseXml, serializeXml, getDescendantsByTagName, getElementText } from "./xml";
import {
  DEFAULT_MAX_UNCOMPRESSED_BYTES,
  hasUnsafeXmlConstructs,
  validateDocxZipStructure,
  validateUploadedBytes,
} from "./security";

export interface DocxPackageStats {
  fileName: string;
  fileSizeBytes: number;
  paragraphCount: number;
  wordCount: number;
  sectionCount: number;
  tableCount: number;
  imageCount: number;
  footnoteCount: number;
  equationCount: number;
  hyperlinkCount: number;
  hasTocField: boolean;
  hasListOfFiguresField: boolean;
  hasListOfTablesField: boolean;
  hasTrackedChanges: boolean;
  hasComments: boolean;
  preservedPartsCount: number;
}

export interface LoadedDocxPackage {
  zip: JSZip;
  fileName: string;
  fileSizeBytes: number;
  documentXmlDoc: Document;
  stylesXmlDoc: Document | null;
  extraXmlParts: Map<string, string>;
  warnings: string[];
  stats: DocxPackageStats;
}

export async function loadDocxPackage(
  fileName: string,
  bytes: Uint8Array
): Promise<LoadedDocxPackage> {
  const byteCheck = validateUploadedBytes(fileName, bytes);
  if (!byteCheck.valid) {
    throw new Error(byteCheck.errors.join(" "));
  }

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch (err) {
    throw new Error(
      `Failed to open DOCX archive: ${err instanceof Error ? err.message : "corrupted ZIP"}`
    );
  }

  const zipCheck = await validateDocxZipStructure(zip, bytes.byteLength);
  if (!zipCheck.valid) {
    throw new Error(zipCheck.errors.join(" "));
  }

  const warnings = [...byteCheck.warnings, ...zipCheck.warnings];

  const docFile = zip.file("word/document.xml");
  if (!docFile) {
    throw new Error("Missing word/document.xml inside DOCX archive.");
  }

  const docXmlStr = await docFile.async("string");
  if (docXmlStr.length > DEFAULT_MAX_UNCOMPRESSED_BYTES) {
    throw new Error("word/document.xml exceeds the maximum allowed uncompressed XML size.");
  }
  if (hasUnsafeXmlConstructs(docXmlStr)) {
    throw new Error("word/document.xml contains disallowed DOCTYPE/ENTITY declarations.");
  }
  let documentXmlDoc: Document;
  try {
    documentXmlDoc = parseXml(docXmlStr);
  } catch (err) {
    throw new Error(
      `word/document.xml is malformed: ${err instanceof Error ? err.message : "XML error"}`
    );
  }

  let stylesXmlDoc: Document | null = null;
  const stylesFile = zip.file("word/styles.xml");
  if (stylesFile) {
    try {
      const stylesStr = await stylesFile.async("string");
      if (hasUnsafeXmlConstructs(stylesStr)) {
        throw new Error("word/styles.xml contains disallowed DOCTYPE/ENTITY declarations.");
      }
      stylesXmlDoc = parseXml(stylesStr);
    } catch {
      warnings.push("word/styles.xml could not be parsed cleanly; style inheritance may be limited.");
    }
  } else {
    warnings.push("word/styles.xml is missing; only direct formatting and defaults are available.");
  }

  const stats = computeDocxStats(zip, fileName, bytes.byteLength, documentXmlDoc);

  if (stats.hasTrackedChanges) {
    warnings.push(
      "Document contains tracked changes (w:ins / w:del). Formatting will preserve tracked changes, but you should review them in Word."
    );
  }

  return {
    zip,
    fileName,
    fileSizeBytes: bytes.byteLength,
    documentXmlDoc,
    stylesXmlDoc,
    extraXmlParts: new Map<string, string>(),
    warnings,
    stats,
  };
}

export function computeDocxStats(
  zip: JSZip,
  fileName: string,
  fileSizeBytes: number,
  documentXmlDoc: Document
): DocxPackageStats {
  const paragraphs = getDescendantsByTagName(documentXmlDoc, "p");
  const tables = getDescendantsByTagName(documentXmlDoc, "tbl");
  const sectPrs = getDescendantsByTagName(documentXmlDoc, "sectPr");
  const drawings = getDescendantsByTagName(documentXmlDoc, "drawing");
  const picts = getDescendantsByTagName(documentXmlDoc, "pict");
  const hyperlinks = getDescendantsByTagName(documentXmlDoc, "hyperlink");
  const ins = getDescendantsByTagName(documentXmlDoc, "ins");
  const del = getDescendantsByTagName(documentXmlDoc, "del");

  // Count math equations (m:oMath)
  const oMath = Array.from(documentXmlDoc.getElementsByTagName("m:oMath"));
  const oMathNs = Array.from(
    documentXmlDoc.getElementsByTagNameNS(
      "http://schemas.openxmlformats.org/officeDocument/2006/math",
      "oMath"
    )
  );
  const equationCount = Math.max(oMath.length, oMathNs.length);

  // Check TOC, List of Figures (TOF), and List of Tables (TOT) fields
  const instrTexts = getDescendantsByTagName(documentXmlDoc, "instrText");
  const fldSimples = getDescendantsByTagName(documentXmlDoc, "fldSimple");
  const allFieldInstrs = [
    ...instrTexts.map((el) => el.textContent || ""),
    ...fldSimples.map((el) => el.getAttribute("w:instr") || ""),
  ];
  const hasTocField = allFieldInstrs.some((s) => /\bTOC\b/i.test(s) && !/\\c\s*"?(Figure|Table)/i.test(s));
  const hasListOfFiguresField = allFieldInstrs.some((s) => /\bTOC\b.*\\c\s*"?Figure/i.test(s));
  const hasListOfTablesField = allFieldInstrs.some((s) => /\bTOC\b.*\\c\s*"?Table/i.test(s));

  // Word count from paragraphs
  let wordCount = 0;
  for (const p of paragraphs) {
    const text = getElementText(p).trim();
    if (text.length > 0) {
      wordCount += text.split(/\s+/).length;
    }
  }

  // Footnotes count
  let footnoteCount = 0;
  const footnoteRefs = getDescendantsByTagName(documentXmlDoc, "footnoteReference");
  footnoteCount = footnoteRefs.length;

  const mediaFiles = Object.keys(zip.files).filter((f) => f.startsWith("word/media/"));
  const imageCount = Math.max(drawings.length + picts.length, mediaFiles.length);

  return {
    fileName,
    fileSizeBytes,
    paragraphCount: paragraphs.length,
    wordCount,
    sectionCount: Math.max(1, sectPrs.length),
    tableCount: tables.length,
    imageCount,
    footnoteCount,
    equationCount,
    hyperlinkCount: hyperlinks.length,
    hasTocField,
    hasListOfFiguresField,
    hasListOfTablesField,
    hasTrackedChanges: ins.length > 0 || del.length > 0,
    hasComments: Boolean(zip.file("word/comments.xml")),
    preservedPartsCount: Object.keys(zip.files).length,
  };
}

/**
 * Rebuilds a new valid DOCX archive from the modified XML documents while
 * preserving all other files, relationships, media, footnotes, equations, etc.
 */
export async function exportDocxPackage(pkg: LoadedDocxPackage): Promise<Uint8Array> {
  const outputZip = new JSZip();

  // Copy every existing entry verbatim (parallelizing async reads), applying extraXmlParts overrides
  const entries = Object.keys(pkg.zip.files);
  await Promise.all(
    entries.map(async (path) => {
      const entry = pkg.zip.files[path];
      if (entry.dir) {
        outputZip.folder(path);
        return;
      }
      if (pkg.extraXmlParts.has(path)) {
        outputZip.file(path, ensureXmlDeclaration(pkg.extraXmlParts.get(path)!));
      } else if (path === "word/document.xml") {
        const serialized = serializeXml(pkg.documentXmlDoc);
        outputZip.file(path, ensureXmlDeclaration(serialized));
      } else if (path === "word/styles.xml" && pkg.stylesXmlDoc) {
        const serialized = serializeXml(pkg.stylesXmlDoc);
        outputZip.file(path, ensureXmlDeclaration(serialized));
      } else {
        const data = await entry.async("uint8array");
        outputZip.file(path, data);
      }
    })
  );

  // Add any newly created XML parts (e.g., word/footer_prelim.xml, word/footer_main.xml)
  for (const [path, xmlContent] of pkg.extraXmlParts.entries()) {
    if (!pkg.zip.files[path]) {
      outputZip.file(path, ensureXmlDeclaration(xmlContent));
    }
  }

  return outputZip.generateAsync({
    type: "uint8array",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
}

function ensureXmlDeclaration(xml: string): string {
  const trimmed = xml.trimStart();
  if (trimmed.startsWith("<?xml")) {
    return trimmed;
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${trimmed}`;
}
