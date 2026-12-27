# ThesisAlign

**ThesisAlign** (`https://thesisalign.com`) is a browser-based academic thesis and dissertation formatting platform for Microsoft Word (`.docx`) documents. Students, doctoral candidates, and researchers can check formatting rules, apply supported layout and typography fixes, and download a separate formatted Word file directly in their browser.

---

## Technology Stack

- **Frontend:** Next.js 15 (`output: "export"`), TypeScript, React 19, Tailwind CSS v4, Lucide icons
- **Document Processing (100% Client-Side):**
  - `jszip` for extracting and rebuilding `.docx` archives
  - `@xmldom/xmldom` / browser `DOMParser` & `XMLSerializer` for Word Open XML editing
  - `pdfjs-dist` (bundled locally at `/pdf.worker.min.mjs`) for text-based PDF guideline extraction
  - Web Workers for non-blocking background document processing
  - `zod` for validated university preset and formatting-rule schemas
- **Testing:** Vitest + Playwright Chromium

---

## Local Development

- **Required Node.js version:** Node.js `20+` (developed on `v24.19.0`)

```bash
npm install
npm run dev
```

### Typechecking, Unit Tests & Static Build

```bash
npm run typecheck
npm test
npm run build
```

---

## Cloudflare Pages Static Deployment

ThesisAlign exports as a pure static site to `out/` with **no Node.js runtime server, no database, and no backend API**.

- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Node.js version:** `20` (or `24`)
- **Security & Caching Headers:** `public/_headers` (CSP compatible with Web Workers, `blob:` downloads, and PDF.js) is automatically copied to `out/`.

### DNS, HTTPS & Canonical Redirects (Cloudflare Dashboard)
Cloudflare Pages `_redirects` only supports relative path redirects, not domain-level redirects. Configure canonical domain redirects in the Cloudflare Dashboard:
1. Connect your repository (or upload `out/`) in Cloudflare Pages.
2. Add custom domains `thesisalign.com` and `www.thesisalign.com` in **Cloudflare Pages → Custom Domains**.
3. **HTTP → HTTPS:** Enable **Always Use HTTPS** under **SSL/TLS → Edge Certificates**.
4. **www → apex (`https://thesisalign.com`):** Under **Rules → Redirect Rules → Create rule**, match Hostname equals `www.thesisalign.com`, set Type = Dynamic, Expression = `concat("https://thesisalign.com", http.request.uri.path)`, Status = `301`, and check **Preserve query string**.
5. **`*.pages.dev` → production domain:** Create a second Redirect Rule matching Hostname ends with `.pages.dev` (or equals `<project>.pages.dev`), redirecting dynamically to `concat("https://thesisalign.com", http.request.uri.path)` with status `301` and **Preserve query string** enabled.

---

## Google Search Console & Bing Webmaster Setup

1. Deploy `https://thesisalign.com`.
2. In Google Search Console, add a **Domain** or **URL prefix (`https://thesisalign.com`)** property and verify ownership via DNS TXT record (recommended) or meta tag in `src/config/site.ts` (`googleSiteVerification`).
3. Submit `https://thesisalign.com/sitemap.xml` in Search Console → Sitemaps and inspect key URLs (`/`, `/thesis-formatter/`, `/university-thesis-formatting/`).
4. In Bing Webmaster Tools, import from Google Search Console or verify via DNS/meta tag (`bingSiteVerification`), then submit `https://thesisalign.com/sitemap.xml`.

---

## Known Limitations

- **Microsoft Word Verification:** Dynamic Word fields (`TOC`, List of Figures, List of Tables, and `PAGE` fields) must be updated inside Microsoft Word (`Ctrl+A` → `F9`) before exporting to PDF.
- **Visual Pagination:** Browser previews are structural approximations and do not replicate Word's exact line-wrap or page-break engine.
- **Scanned PDFs:** Image-only guideline PDFs cannot be parsed without OCR; use manual settings or a `.docx` template instead.
