import type JSZip from "jszip";

export const DEFAULT_MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const DEFAULT_MAX_UNCOMPRESSED_BYTES = 150 * 1024 * 1024; // 150 MB
export const DEFAULT_MAX_ZIP_ENTRIES = 5000;
export const DEFAULT_MAX_COMPRESSION_RATIO = 100;

export interface SecurityValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validates raw uploaded bytes before unzipping:
 * - Non-empty
 * - File size within limit
 * - ZIP magic bytes (PK\x03\x04 or PK\x05\x06)
 * - Rejects macro-enabled .docm extensions
 */
export function validateUploadedBytes(
  fileName: string,
  bytes: Uint8Array,
  maxSizeBytes: number = DEFAULT_MAX_FILE_SIZE_BYTES
): SecurityValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const lowerName = fileName.toLowerCase();
  if (lowerName.endsWith(".docm")) {
    errors.push(
      "Macro-enabled Word documents (.docm) are rejected for security. Please save as a standard .docx file."
    );
  } else if (lowerName.endsWith(".doc")) {
    errors.push(
      "Legacy binary .doc files are not supported. Please convert to .docx in Microsoft Word or LibreOffice first."
    );
  } else if (!lowerName.endsWith(".docx")) {
    warnings.push("File extension is not .docx; validating internal ZIP/DOCX structure.");
  }

  if (bytes.byteLength === 0) {
    errors.push("The uploaded file is empty (0 bytes).");
    return { valid: false, errors, warnings };
  }

  if (bytes.byteLength > maxSizeBytes) {
    errors.push(
      `File size (${(bytes.byteLength / (1024 * 1024)).toFixed(2)} MB) exceeds the ${(
        maxSizeBytes /
        (1024 * 1024)
      ).toFixed(0)} MB browser processing limit.`
    );
  }

  // Check ZIP local file header signature: PK\x03\x04 (or empty archive PK\x05\x06)
  const isZipMagic =
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    ((bytes[2] === 0x03 && bytes[3] === 0x04) || (bytes[2] === 0x05 && bytes[3] === 0x06));

  if (!isZipMagic) {
    errors.push(
      "Invalid file signature: the file is not a valid ZIP/DOCX archive."
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validates the extracted JSZip archive for:
 * - Required DOCX parts
 * - ZIP bomb indicators (entry count, uncompressed size, compression ratio)
 * - Macro binaries (vbaProject.bin)
 * - Suspicious external relationships
 */
export async function validateDocxZipStructure(
  zip: JSZip,
  compressedSizeBytes: number
): Promise<SecurityValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const fileNames = Object.keys(zip.files);
  if (fileNames.length > DEFAULT_MAX_ZIP_ENTRIES) {
    errors.push(
      `Archive contains ${fileNames.length} entries, exceeding the maximum allowed (${DEFAULT_MAX_ZIP_ENTRIES}).`
    );
    return { valid: false, errors, warnings };
  }

  // Reject macro-enabled packages even if renamed to .docx
  const hasMacros = fileNames.some(
    (name) =>
      name.toLowerCase().includes("vbaproject.bin") ||
      name.toLowerCase().endsWith(".bin") && name.toLowerCase().includes("vba")
  );
  if (hasMacros) {
    errors.push(
      "Document contains embedded VBA macros (vbaProject.bin), which are blocked for security."
    );
  }

  // Check required OOXML parts
  const requiredParts = ["[Content_Types].xml", "_rels/.rels", "word/document.xml"];
  for (const part of requiredParts) {
    if (!zip.file(part)) {
      errors.push(`Missing required DOCX package part: ${part}`);
    }
  }

  // Check declared/actual uncompressed sizes to guard against ZIP bombs
  let totalUncompressedBytes = 0;
  for (const name of fileNames) {
    const entry = zip.files[name];
    if (entry.dir) continue;
    // JSZip internal _data may have uncompressedSize before decompression
    const internalData = (entry as unknown as { _data?: { uncompressedSize?: number } })._data;
    const estSize = internalData?.uncompressedSize;
    if (typeof estSize === "number" && estSize > 0) {
      totalUncompressedBytes += estSize;
    }
    if (totalUncompressedBytes > DEFAULT_MAX_UNCOMPRESSED_BYTES) {
      errors.push(
        "Archive uncompressed size exceeds the 150 MB safety limit (possible ZIP bomb)."
      );
      return { valid: false, errors, warnings };
    }
  }

  if (
    compressedSizeBytes > 0 &&
    totalUncompressedBytes > 0 &&
    totalUncompressedBytes / compressedSizeBytes > DEFAULT_MAX_COMPRESSION_RATIO
  ) {
    errors.push(
      `Suspicious compression ratio detected (${Math.round(
        totalUncompressedBytes / compressedSizeBytes
      )}:1). File rejected for safety.`
    );
  }

  // Check .rels files for external template/object references (hyperlinks are safe & ignored)
  const relsFiles = fileNames.filter((n) => n.endsWith(".rels"));
  for (const relsPath of relsFiles) {
    const relsFile = zip.file(relsPath);
    if (!relsFile) continue;
    const relsXml = await relsFile.async("string");
    if (relsXml.length > 5 * 1024 * 1024 || hasUnsafeXmlConstructs(relsXml)) {
      errors.push(`Unsafe or oversized XML in ${relsPath}.`);
      return { valid: false, errors, warnings };
    }
    if (
      relsXml.includes('TargetMode="External"') &&
      (relsXml.includes("attachedTemplate") ||
        relsXml.includes("oleObject") ||
        relsXml.includes("subDocument"))
    ) {
      warnings.push(
        `Document references an external resource in ${relsPath}. External resources are never fetched by ThesisAlign.`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Detects unsafe XML constructs such as DOCTYPE / ENTITY declarations (XXE / entity expansion).
 */
export function hasUnsafeXmlConstructs(xml: string): boolean {
  const head = xml.slice(0, 4096).toUpperCase();
  return head.includes("<!DOCTYPE") || head.includes("<!ENTITY");
}

/**
 * Escapes HTML special characters for safe preview rendering.
 */
export function sanitizeTextForHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
