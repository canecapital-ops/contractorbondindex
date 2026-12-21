# ContractorBondIndex.com — Niche #2 MVP (Cane Capital LLC)

Primary-source US state contractor licensing fee, statutory surety bond, and commercial insurance cost calculator directory.

## Domain Selection (RDAP + Google DNS Verified Dec 20, 2026)
- **#1 Launch Domain:** `contractorbondindex.com` (Verisign RDAP HTTP 404 + Google DNS NXDOMAIN Status 3)
- **Verified Backups:** `bondandlicense.com`, `contractorcoverindex.com`

## Architecture & Stack (Zero Cloudflare)
- **Registrar & DNS:** Porkbun (~$11/yr `.com`, free WHOIS privacy & DNS)
- **Repository:** GitHub
- **Static Hosting & SSL:** Vercel (free tier) or GitHub Pages — **zero Cloudflare anywhere**
- **Framework:** Astro 5 static export (`output: "static"`, `dist/`)
- **Indexing:** Google Search Console + Bing Webmaster Tools / IndexNow

## Local Build & Validation
```bash
npm install
npm run build
node scripts/validate-site.mjs
```

## Deploying to Vercel or GitHub Pages
1. Push this repo to GitHub under Cane Capital LLC's account.
2. **Vercel:** Import repo, set Framework Preset = `Astro`, Build Command = `npm run build`, Output Directory = `dist`, and attach `contractorbondindex.com` via Porkbun A/CNAME records.
3. **GitHub Pages (alternative):** Enable Pages via GitHub Actions (`withastro/action@v3`) and configure Porkbun A/CNAME records + `CNAME` file.
4. Submit `https://contractorbondindex.com/sitemap.xml` to Google Search Console and Bing Webmaster Tools.

## Activating Affiliate Tracking Links
Edit `data/affiliates.json` and replace `"trackingUrl": null` for each approved partner (Embroker, Thimble, Hiscox, ERGO NEXT). The `buildVendorUrl()` helper automatically appends `?subid=<page_context>_<vendor>` across all 21+ pages.

## Nightly Publishing Cadence (1 Page/Night)
Add one newly verified state file under `data/states/<state-slug>.json` (citing official state board URLs and `lastVerifiedDate`), run `npm run build && node scripts/validate-site.mjs`, commit, and push to auto-deploy.
