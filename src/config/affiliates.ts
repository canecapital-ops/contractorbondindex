// ContractorBondIndex affiliate switch (Cane Capital LLC).
//
// Handoff AI (Trackdesk, Offer ID 9ca71101-2293-48fc-a0c2-f0a6b5d38cd3), approved for Cane Capital LLC Dec 21, 2026:
// AI construction estimating, proposals and CRM for contractors, remodelers and builders.
// Card: src/components/HandoffOfferCard.astro; also in the CRO strip.
// Clicks fire Microsoft UET custom event "handoff_affiliate_click" (listener in BaseLayout).
// The URL must stay verbatim: Handoff links intentionally carry no data-partner attribute so the
// portfolio attribution script never appends cc_ref to the tracking URL.
// Never publish commission rates on the site.

export const HANDOFF_AFFILIATE_URL =
  "https://handoff.ai/?linkId=lp_756439&sourceId=cane-capital-llc&tenantId=handoff";

export function isHandoffLive(): boolean {
  try {
    return HANDOFF_AFFILIATE_URL.trim() !== "" && new URL(HANDOFF_AFFILIATE_URL.trim()).protocol === "https:";
  } catch {
    return false;
  }
}
