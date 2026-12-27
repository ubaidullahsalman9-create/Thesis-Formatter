import {
  parseGuidelineTextToRules,
  type PdfGuidelineExtractionResult,
} from "@/engine/pdf-guidelines";

const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_PDF_PAGES = 60;

export async function extractPdfGuidelinesInBrowser(
  file: File
): Promise<PdfGuidelineExtractionResult> {
  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error("Guideline PDF exceeds the 25 MB browser limit.");
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Verify %PDF- magic header
  const header = String.fromCharCode(...bytes.slice(0, 5));
  if (header !== "%PDF-") {
    throw new Error("Invalid PDF file signature.");
  }

  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;

  const pageCount = pdf.numPages;
  const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES);
  const pageTexts: string[] = [];

  for (let i = 1; i <= pagesToRead; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    pageTexts.push(strings.join(" "));
  }

  await pdf.destroy();

  const fullText = pageTexts.join("\n\n");
  const result = parseGuidelineTextToRules(fullText, pageCount, file.name);
  if (pageCount > MAX_PDF_PAGES) {
    result.warnings.push(
      `PDF has ${pageCount} pages; only the first ${MAX_PDF_PAGES} pages were scanned.`
    );
  }
  return result;
}
