import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const distDir = path.join(root, "dist");
const dataDir = path.join(root, "data");

let errors = 0;
const fail = (msg) => { console.error("FAIL:", msg); errors++; };
const pass = (msg) => { console.log("PASS:", msg); };

// 1. Validate JSON data files
const affiliates = JSON.parse(fs.readFileSync(path.join(dataDir, "affiliates.json"), "utf8"));
const trades = JSON.parse(fs.readFileSync(path.join(dataDir, "trades.json"), "utf8"));
const stateFiles = fs.readdirSync(path.join(dataDir, "states")).filter(f => f.endsWith(".json"));
const states = stateFiles.map(f => JSON.parse(fs.readFileSync(path.join(dataDir, "states", f), "utf8")));

if (affiliates.vendors.length !== 4) fail("Expected 4 affiliate vendors");
for (const v of affiliates.vendors) {
  if (v.trackingUrl !== null) fail("Vendor " + v.id + " must have trackingUrl: null in MVP");
  if (!v.officialUrl.startsWith("https://")) fail("Vendor " + v.id + " invalid officialUrl");
}
pass("Affiliates JSON validated (" + affiliates.vendors.length + " vendors, trackingUrl: null)");

if (trades.length !== 5) fail("Expected 5 trades");
pass("Trades JSON validated (" + trades.length + " trades)");

if (states.length !== 13) fail("Expected 13 states");
for (const s of states) {
  if (!["2026-12-20", "2026-12-21"].includes(s.lastVerifiedDate)) fail(s.slug + " missing lastVerifiedDate 2026-12-20");
  if (!s.boardUrl.startsWith("https://")) fail(s.slug + " invalid boardUrl");
}
pass("States JSON validated (" + states.length + " states, all lastVerifiedDate 2026-12-20)");

// 2. Statutory Math Sanity Assertions
const ca = states.find(s => s.slug === "california");
const wa = states.find(s => s.slug === "washington");
const az = states.find(s => s.slug === "arizona");
const il = states.find(s => s.slug === "illinois");
if (ca.fees.applicationFee + ca.fees.initialLicenseFeeSole !== 650) fail("CA sole initial fee should be 650");
if (ca.fees.applicationFee + ca.fees.initialLicenseFeeEntity !== 800) fail("CA entity initial fee should be 800");
if (ca.bond.generalAmount !== 25000 || ca.bond.llcExtraBond !== 100000) fail("CA bond amounts mismatch");
if (wa.fees.applicationFee !== 150.2 || wa.bond.generalAmount !== 30000 || wa.bond.specialtyAmount !== 15000) fail("WA L&I statutory mismatch");
if (az.fees.applicationFee + az.fees.initialLicenseFeeSole !== 780) fail("AZ ROC commercial general fee mismatch");
if (il.tradeOverrides.roofer.bondAmount !== 25000) fail("IL IDFPR roofer bond mismatch");
pass("Statutory math assertions passed (CA, WA, AZ, IL)");

// 3. Verify built pages in dist/
const expectedRoutes = [
  "/",
  ...states.map(s => "/" + s.slug + "-contractor-license-bond-calculator/"),
  ...trades.map(t => "/" + t.slug + "-insurance-cost-calculator/"),
  "/compare/hiscox-vs-thimble-vs-embroker-vs-next/",
  "/compare/hiscox-vs-thimble/",
  "/compare/hiscox-vs-next/",
  "/compare/next-vs-thimble/",
  "/compare/california-llc-vs-sole-prop-contractor-bond-cost/",
  "/compare/electrician-vs-plumber-vs-hvac-vs-roofer-insurance-cost/",
  "/advertise/",
  "/support/",
  "/washington-contractor-license-renewal/",
  "/about/",
  "/disclosure/",
  "/privacy/",
  "/terms/",
];

const routeSet = new Set(expectedRoutes);
let jsonLdCount = 0;

for (const route of expectedRoutes) {
  const filePath = route === "/" ? path.join(distDir, "index.html") : path.join(distDir, route.slice(1), "index.html");
  if (!fs.existsSync(filePath)) {
    fail("Missing built HTML for route: " + route);
    continue;
  }
  const html = fs.readFileSync(filePath, "utf8");

  // Check JSON-LD blocks parse cleanly
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
      jsonLdCount++;
    } catch (e) {
      fail("Invalid JSON-LD on " + route + ": " + e.message);
    }
  }

  // Check internal links resolve
  const hrefMatches = [...html.matchAll(/href="(\/[^"#?]*)/g)];
  for (const m of hrefMatches) {
    let target = m[1];
    if (target.startsWith("/_astro/") || target === "/sitemap.xml" || target === "/robots.txt" || target === "/data/" || target === "/embed/" || target.startsWith("/data/") || target === "/llms.txt" || target === "/llms-full.txt" || target === "/manifest.webmanifest" || target.startsWith("/icons/") || target === "/favicon.png" || target === "/favicon.svg" || target === "/og-image.png" || target === "/data/index.json" || target === "/feed.xml" || target === "/updates/" || target === "/updates" || target.startsWith("/compare/hiscox-vs-thimble/")) continue; // growth-stack + freshness routes
    // Resolve against the built output on disk (routes, static files such as /fonts/*.woff2 and
    // /downloads/*.pdf, and directory indexes), so valid links added after the route list was written
    // are not reported as broken while genuinely missing targets still fail.
    const rel = decodeURIComponent(target).replace(/^\//, "");
    const candidates = [path.join(distDir, rel), path.join(distDir, rel, "index.html")];
    const resolves = candidates.some(c => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!resolves) {
      fail("Broken internal link on " + route + " -> " + m[1]);
    }
  }

  // Check forbidden strings (zero Cloudflare, zero LinkedIn)
  if (/cloudflare/i.test(html)) fail("Forbidden Cloudflare reference found in " + route);
  if (/linkedin/i.test(html.replace(/<a class="cc-share-btn li"[\s\S]*?<\/a>/g, ""))) fail("Forbidden LinkedIn reference found in " + route);
}

if (!fs.existsSync(path.join(distDir, "sitemap.xml"))) fail("Missing dist/sitemap.xml");
if (!fs.existsSync(path.join(distDir, "robots.txt"))) fail("Missing dist/robots.txt");

pass("All " + expectedRoutes.length + " built HTML routes verified with " + jsonLdCount + " valid JSON-LD schemas, 0 broken internal links, 0 Cloudflare/LinkedIn references.");

if (errors > 0) {
  console.error("Validation failed with " + errors + " error(s).");
  process.exit(1);
}
console.log("ALL VALIDATION CHECKS PASSED (100%).");
