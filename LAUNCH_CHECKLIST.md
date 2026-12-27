# ThesisAlign Launch & Verification Checklist

## 1. Completed and Verified
- [x] `npm run typecheck` (`tsc --noEmit`) — 0 errors
- [x] `npm test` (`vitest run`) — all regression and document integrity tests passed
- [x] `npm run build` (`next build` static export) — 37/37 routes exported to `out/`
- [x] Fixed duplicate brand names in metadata titles for `/resources/`, `/privacy-policy/`, and `/terms-of-use/`
- [x] Improved H1 headings on all 8 US university pages to include university name and thesis/dissertation formatting intent
- [x] Added concise SEO sections, examples, FAQs, and limitations below the upload area on `/thesis-formatter/` and `/thesis-formatting-checker/`
- [x] Expanded `/dissertation-formatter/`, `/research-paper-formatter/`, and `/academic-document-formatter/` with distinct capability-specific content
- [x] Enhanced all 10 educational guides in `/resources/` with troubleshooting tips, original examples, and verified authoritative references
- [x] Added prominent **"Fix my formatting issues"** transition action in `/thesis-formatting-checker/` preserving the loaded document, preset, settings, and analysis
- [x] `out/sitemap.xml` — verified 30 canonical `https://thesisalign.com` URLs; Pakistani presets and demo preset excluded
- [x] `out/robots.txt` — verified `Allow: /` and `Sitemap: https://thesisalign.com/sitemap.xml`
- [x] `out/_headers` — verified security headers and CSP compatible with Web Workers, `blob:` downloads, and `pdf.worker.min.mjs`
- [x] `ANALYTICS_CONFIG.enabled = false` in `src/lib/analytics.ts` and `contactEmailConfigured = false` in `src/config/site.ts`

## 2. Must Complete Before Public Launch (Owner Actions)
- [ ] **Resolve Failing HTTPS `www.thesisalign.com` Domain in Cloudflare Dashboard:**
  1. In **Cloudflare Pages → Custom domains** (or **Workers & Pages → Settings → Domains & Routes**), ensure **both** `thesisalign.com` and `www.thesisalign.com` are attached so Cloudflare provisions an edge SSL/TLS certificate for `www.thesisalign.com`.
  2. In **SSL/TLS → Edge Certificates**, enable **Always Use HTTPS**.
  3. In **Rules → Redirect Rules**, create a **Single Redirect** rule (do **not** use `_redirects` for domain-level rules):
     - **When incoming requests match:** Hostname equals `www.thesisalign.com`
     - **Then URL redirect:** Type `Dynamic`, Expression `concat("https://thesisalign.com", http.request.uri.path)`, Status code `301`, **Preserve query string** checked.
  4. Optionally add a second Redirect Rule for `*.pages.dev` (or `*.workers.dev`) → `https://thesisalign.com` (`301`, preserve path & query string).
- [ ] **Configure Support Mailbox:** Set up `support@thesisalign.com`, confirm it receives mail, and set `contactEmailConfigured: true` in `src/config/site.ts` before rebuilding.
- [ ] **Confirm Legal Entity Details (`src/app/terms-of-use/page.tsx`):** Replace the flagged owner review note (`Owner legal entity name and governing jurisdiction should be confirmed before commercial launch`) with your confirmed legal entity name and governing jurisdiction.
- [ ] **Manual Microsoft Word Verification (5 Authentic Theses):** Microsoft Word is not installed in the build environment. Open `qa-samples/sample-thesis-*.docx` and 5 permission-based authentic thesis `.docx` files in Microsoft Word (Windows/macOS) and verify clean opening, layout, intact equations/tables/images, `PAGE` fields, and `Ctrl+A` → `F9` TOC/LOF/LOT updates.

## 3. Dependency Security Audit Summary (`npm audit --omit=dev --json`)
- **`next` / `postcss` (`<=8.5.22`, GHSA-qx2v-qp2m-jg93, GHSA-6g55-p6wh-862q, GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849):** Build-time only in static export (`output: "export"`). PostCSS only processes local trusted CSS during `npm run build` and never runs on user-supplied input in the browser. Remediation requires a major upgrade to `next@16.5.3`.
- **`zod` (`<4.6.6`, GHSA-mrhx-c7xc-m3w5):** Used in `src/engine/schema.ts` to validate internal formatting rule configurations (`FormattingRuleSetSchema`), not arbitrary untrusted collections. Remediation requires a major upgrade to `zod@4.6.7`.

## 4. Can Complete After Deployment
- [ ] **Google Search Console & Bing Webmaster Tools:** Verify `https://thesisalign.com` via DNS TXT (or tokens in `src/config/site.ts`) and submit `https://thesisalign.com/sitemap.xml`.
- [ ] **Live Lighthouse Audit:** Run Chrome DevTools Lighthouse (Mobile & Desktop) against `https://thesisalign.com/` and `https://thesisalign.com/thesis-formatter/`.
- [ ] **Privacy-Friendly Analytics (Optional):** Configure a privacy-friendly provider in `src/lib/analytics.ts` and update `src/app/privacy-policy/page.tsx` before enabling.
