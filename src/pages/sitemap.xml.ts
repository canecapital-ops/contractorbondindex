import type { APIRoute } from "astro";
import { getStates, getTrades } from "../lib/data";

// /embed/ is intentionally excluded: it is noindex,follow (iframe embed widget), and listing it
// in sitemap.xml triggers Search Console "Submitted URL marked 'noindex'" errors.
export const GET: APIRoute = () => {
  const site = "https://contractorbondindex.com";
  const lastmod = "2026-12-22";
  const changed27 = ["/", "/updates/", "/compare/next-vs-thimble/"];
  const states = getStates();
  const trades = getTrades();

  const paths = [
    "/",
    ...states.map(s => "/" + s.slug + "-contractor-license-bond-calculator/"),
    ...trades.map(t => "/" + t.slug + "-insurance-cost-calculator/"),
    "/compare/hiscox-vs-thimble-vs-embroker-vs-next/",
    "/compare/california-llc-vs-sole-prop-contractor-bond-cost/",
    "/compare/electrician-vs-plumber-vs-hvac-vs-roofer-insurance-cost/",
    "/about/",
    "/disclosure/",
    "/privacy/",
    "/terms/",
    "/data/", "/compare/hiscox-vs-thimble/", "/compare/hiscox-vs-next/", "/compare/next-vs-thimble/", "/updates/", "/advertise/",
    "/washington-contractor-license-renewal/",
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(p => [
      "  <url>",
      "    <loc>" + site + p + "</loc>",
      "    <lastmod>" + (changed27.includes(p) ? "2026-12-27" : lastmod) + "</lastmod>",
      "  </url>",
    ].join("\n")),
    "</urlset>",
  ].join("\n") + "\n";

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
