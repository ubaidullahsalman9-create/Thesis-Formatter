# ThesisAlign Launch & Verification Checklist

## 1. Completed and Verified
- [x] `npm run typecheck` (`tsc --noEmit`) — 0 errors
- [x] `npm test` (`vitest run`) — 6 test files, 21/21 tests passed (including 10,000+ word integrity, valid 64×32 PNG, Word `PAGE` fields, security, and all 8 US university presets)
- [x] `npm run build` (`next build` static export) — 37/37 routes exported to `out/`
- [x] `out/sitemap.xml` — verified 30 canonical `https://thesisalign.com` URLs; Pakistani presets and demo preset excluded
- [x] `out/robots.txt` — verified `Allow: /` and `Sitemap: https://thesisalign.com/sitemap.xml`
- [x] `out/_headers` — verified security headers and CSP compatible with Web Workers, `blob:` downloads, and `pdf.worker.min.mjs`
- [x] Unsupported domain-level `_redirects` removed and replaced with Cloudflare Dashboard Redirect Rules documentation
- [x] Playwright E2E against static `out/` server — verified homepage, workspace, DOCX upload/format/download, PDF guideline extraction, Word template inspection, university preselection, error handling, genuine HTTP 404, 0 external requests, and responsive viewports (`320px`–`1920px`)
- [x] `ANALYTICS_CONFIG.enabled = false` in `src/lib/analytics.ts` and `contactEmailConfigured = false` in `src/config/site.ts`

## 2. Must Complete Before Public Launch
- [ ] **Register & Connect Domain:** Register `thesisalign.com`, deploy `out/` to Cloudflare Pages, and attach `thesisalign.com` + `www.thesisalign.com`.
- [ ] **Configure Cloudflare Redirect Rules:** Enable **Always Use HTTPS**, add `www.thesisalign.com` → `https://thesisalign.com` (`301`, preserve path & query string), and add `*.pages.dev` → `https://thesisalign.com` (`301`, preserve path & query string).
- [ ] **Configure Support Mailbox:** Set up `support@thesisalign.com` and set `contactEmailConfigured: true` in `src/config/site.ts` before rebuilding.
- [ ] **Confirm Legal Entity Details:** Replace the operator/jurisdiction note in `src/app/terms-of-use/page.tsx` with your actual legal entity and jurisdiction.
- [ ] **Manual Microsoft Word Verification (5 Authentic Theses):** Microsoft Word is not installed in the build environment. Open `qa-samples/sample-thesis-*.docx` and 5 permission-based authentic thesis `.docx` files in Microsoft Word (Windows/macOS) and verify:
  1. Clean open with zero file-repair dialogs.
  2. Paper size, margins, body font, size, line spacing, and heading hierarchy match university guidelines.
  3. Embedded images, tables, footnotes, hyperlinks, and equations remain intact.
  4. `PAGE` fields render in footers with correct Roman → Arabic transitions (or continuous Arabic for UF).
  5. `Ctrl+A` → `F9` cleanly updates `TOC`, List of Figures, and List of Tables fields.

## 3. Can Complete After Deployment
- [ ] **Google Search Console & Bing Webmaster Tools:** Verify `https://thesisalign.com` via DNS TXT (or tokens in `src/config/site.ts`) and submit `https://thesisalign.com/sitemap.xml`.
- [ ] **Live Lighthouse Audit:** Run Chrome DevTools Lighthouse (Mobile & Desktop) against `https://thesisalign.com/` and `https://thesisalign.com/thesis-formatter/` to record live production scores.
- [ ] **Privacy-Friendly Analytics (Optional):** Configure a privacy-friendly provider in `src/lib/analytics.ts` and update `src/app/privacy-policy/page.tsx` before enabling.
