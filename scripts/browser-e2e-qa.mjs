import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.QA_BASE_URL || "http://localhost:3000";
const SHOT_DIR = path.resolve(process.cwd(), "qa-screenshots");

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const cacheDir = path.join(process.env.HOME || "", ".cache", "ms-playwright");
  let executablePath;
  if (fs.existsSync(cacheDir)) {
    const dirs = fs.readdirSync(cacheDir).filter((d) => d.startsWith("chromium-"));
    for (const d of dirs) {
      const candidate = path.join(cacheDir, d, "chrome-linux", "chrome");
      const candidate64 = path.join(cacheDir, d, "chrome-linux64", "chrome");
      if (fs.existsSync(candidate)) {
        executablePath = candidate;
        break;
      }
      if (fs.existsSync(candidate64)) {
        executablePath = candidate64;
        break;
      }
    }
  }

  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    acceptDownloads: true,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const externalRequests = [];

  let expecting404 = false;
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      if (expecting404 && msg.text().includes("404 (Not Found)")) return;
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("request", (req) => {
    const url = req.url();
    if (!url.startsWith(BASE_URL) && !url.startsWith("blob:") && !url.startsWith("data:")) {
      externalRequests.push(url);
    }
  });

  console.log("1. Testing Homepage & capturing desktop screenshot...");
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const heroText = await page.textContent("body");
  if (!heroText?.includes("Online Thesis & Dissertation Formatter")) {
    throw new Error("Homepage missing expected hero headline.");
  }
  await page.screenshot({ path: path.join(SHOT_DIR, "01-homepage-desktop.png"), fullPage: true });

  console.log("2. Navigating to empty workspace & capturing screenshot...");
  await page.goto(`${BASE_URL}/thesis-formatter/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Choose Word File/i }).waitFor({ timeout: 5000 });
  await page.screenshot({ path: path.join(SHOT_DIR, "02-workspace-empty.png"), fullPage: true });

  console.log("3. Loading sample thesis & testing Select All Fixes...");
  await page.getByRole("button", { name: /Try with a sample thesis/i }).click();
  await page.getByText("Document ready").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Formatting report/i }).waitFor({ timeout: 15000 });
  await page.getByLabel(/Select All Fixes/i).waitFor({ timeout: 5000 });
  await page.screenshot({ path: path.join(SHOT_DIR, "03-workspace-loaded-issues.png"), fullPage: true });

  console.log("4. Applying formatting...");
  await page.getByRole("button", { name: /Apply formatting/i }).click();
  await page.getByRole("button", { name: /Download Word file/i }).waitFor({ timeout: 15000 });
  await page.screenshot({ path: path.join(SHOT_DIR, "04-workspace-applied.png"), fullPage: true });

  console.log("5. Testing DOCX download...");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Download Word file/i }).click(),
  ]);
  const dlFilename = download.suggestedFilename();
  const dlPath = await download.path();
  const dlSize = fs.statSync(dlPath).size;
  console.log(`   Downloaded: ${dlFilename} (${dlSize} bytes)`);
  if (!dlFilename.endsWith("-formatted.docx") || dlSize < 1000) {
    throw new Error(`Invalid downloaded DOCX: ${dlFilename} (${dlSize} bytes)`);
  }

  console.log("6. Testing Document Preview & Before/After toggle...");
  await page.getByRole("button", { name: /Document preview/i }).click();
  await page.getByRole("button", { name: "Before", exact: true }).click();
  await page.getByRole("button", { name: "After", exact: true }).click();
  await page.screenshot({ path: path.join(SHOT_DIR, "05-workspace-preview.png"), fullPage: true });

  console.log("7. Testing Start over (Reset)...");
  await page.getByRole("button", { name: /Start over/i }).click();
  await page.getByText(/Drop your Word/i).waitFor({ timeout: 5000 });

  console.log("8. Testing malformed file error handling...");
  const badFilePath = "/tmp/corrupt-test.docx";
  fs.writeFileSync(badFilePath, "NOT A VALID ZIP OR DOCX");
  const fileInput = page.locator('input[type="file"][accept=".docx"]').first();
  await fileInput.setInputFiles(badFilePath);
  await page.getByText(/Unable to open document/i).waitFor({ timeout: 10000 });

  console.log("8b. Testing university preselection, Word template, PDF guideline extraction, & manual settings...");
  await page.goto(`${BASE_URL}/thesis-formatter/?preset=university-of-florida`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Try with a sample thesis/i }).click();
  await page.getByText("Document ready").waitFor({ timeout: 15000 });
  const presetVal = await page.locator('select[aria-label="Select university preset"]').inputValue();
  if (presetVal !== "university-of-florida") {
    throw new Error(`Expected university-of-florida preselected, got ${presetVal}`);
  }
  await page.getByRole("button", { name: /Word template/i }).click();
  const tplInput = page.locator('input[type="file"][accept=".docx"]').first();
  await tplInput.setInputFiles(path.resolve(process.cwd(), "qa-samples/sample-thesis-original.docx"));
  await page.getByText(/Detected page size/i).waitFor({ timeout: 10000 });

  await page.getByRole("button", { name: /Guideline PDF/i }).click();
  // Create a minimal valid text-based PDF
  const pdfPath = "/tmp/test-guideline.pdf";
  const pdfBody = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 120 >> stream
BT /F1 12 Tf 72 720 Td (Use US Letter paper, 1.0 inch margins, Times New Roman 12 pt, 2.0 double spacing.) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000412 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
481
%%EOF`;
  fs.writeFileSync(pdfPath, pdfBody);
  const pdfInput = page.locator('input[type="file"][accept=".pdf"]').first();
  await pdfInput.setInputFiles(pdfPath);
  await page.getByText(/Found \d+ rule/i).waitFor({ timeout: 15000 });

  console.log("9. Testing University Directory, Individual University & Dissertation pages...");
  await page.goto(`${BASE_URL}/university-thesis-formatting/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(SHOT_DIR, "06-university-directory.png"), fullPage: true });

  await page.goto(`${BASE_URL}/thesis-formatting/ut-austin/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(SHOT_DIR, "07-university-ut-austin.png"), fullPage: true });

  await page.goto(`${BASE_URL}/dissertation-formatter/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(SHOT_DIR, "08-dissertation-formatter.png"), fullPage: true });

  const seoRoutes = [
    "/thesis-formatting/ut-austin/",
    "/thesis-formatting/texas-am/",
    "/thesis-formatting/university-of-florida/",
    "/thesis-formatting/university-of-michigan/",
    "/thesis-formatting/ohio-state/",
    "/thesis-formatting/ucla/",
    "/thesis-formatting/purdue/",
    "/thesis-formatting/usc/",
    "/university-thesis-formatting/",
    "/dissertation-formatter/",
    "/research-paper-formatter/",
    "/academic-document-formatter/",
    "/resources/",
    "/resources/how-to-format-a-thesis-in-word/",
    "/resources/thesis-formatting-guide/",
    "/resources/thesis-page-numbering/",
    "/resources/dissertation-page-numbering/",
    "/resources/thesis-margins/",
    "/resources/thesis-table-of-contents/",
    "/resources/thesis-heading-format/",
    "/resources/thesis-title-page/",
    "/resources/thesis-formatting-checklist/",
    "/resources/dissertation-formatting-checklist/",
    "/about/",
    "/contact/",
    "/privacy-policy/",
    "/terms-of-use/",
  ];
  for (const route of seoRoutes) {
    const resp = await page.goto(`${BASE_URL}${route}`, { waitUntil: "domcontentloaded" });
    if (!resp || resp.status() !== 200) {
      throw new Error(`SEO route ${route} returned status ${resp?.status()}`);
    }
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    if (!canonical || !canonical.startsWith("https://thesisalign.com")) {
      throw new Error(`Invalid canonical link on ${route}: ${canonical}`);
    }
  }

  console.log("9b. Verifying sitemap.xml, robots.txt, branding assets, and 404...");
  const smResp = await page.request.get(`${BASE_URL}/sitemap.xml`);
  const smText = await smResp.text();
  if (!smText.includes("https://thesisalign.com/") || smText.includes("nust") || smText.includes("generic-academic-demonstration")) {
    throw new Error("sitemap.xml contains unexpected or missing URLs.");
  }
  const rbResp = await page.request.get(`${BASE_URL}/robots.txt`);
  const rbText = await rbResp.text();
  if (!rbText.includes("https://thesisalign.com/sitemap.xml")) {
    throw new Error("robots.txt missing production sitemap URL.");
  }
  for (const asset of ["/favicon.svg", "/apple-touch-icon.png", "/og-image.png"]) {
    const aResp = await page.request.get(`${BASE_URL}${asset}`);
    if (aResp.status() !== 200) throw new Error(`Missing branding asset: ${asset}`);
  }
  expecting404 = true;
  const notFoundResp = await page.goto(`${BASE_URL}/this-route-does-not-exist/`, { waitUntil: "domcontentloaded" });
  expecting404 = false;
  if (!notFoundResp || notFoundResp.status() !== 404) {
    throw new Error(`Expected genuine HTTP 404 for unknown route, got ${notFoundResp?.status()}`);
  }
  const notFoundText = await page.textContent("body");
  if (!notFoundText?.includes("404")) {
    throw new Error("Custom 404 page did not render.");
  }

  console.log("10. Testing Responsive Viewports (320, 390, 768, 1024, 1440, 1920) & mobile screenshots...");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    if (width === 390) {
      await page.screenshot({ path: path.join(SHOT_DIR, "09-homepage-mobile.png"), fullPage: true });
    }
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    if (homeOverflow) {
      throw new Error(`Horizontal overflow detected on homepage at ${width}px.`);
    }
    await page.goto(`${BASE_URL}/thesis-formatter/`, { waitUntil: "networkidle" });
    const wsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    if (wsOverflow) {
      throw new Error(`Horizontal overflow detected on workspace at ${width}px.`);
    }
  }

  await browser.close();

  if (externalRequests.length > 0) {
    throw new Error(`External network requests detected: ${externalRequests.join(", ")}`);
  }
  if (pageErrors.length > 0) {
    throw new Error(`Page runtime errors: ${pageErrors.join("; ")}`);
  }
  if (consoleErrors.length > 0) {
    throw new Error(`Console errors: ${consoleErrors.join("; ")}`);
  }

  console.log("ALL BROWSER E2E QA & SCREENSHOT CHECKS PASSED! Zero external requests, zero console/page errors.");
}

main().catch((err) => {
  console.error("BROWSER QA FAILED:", err);
  process.exit(1);
});
