import fs from "node:fs";
import path from "node:path";

export interface AffiliateVendor {
  id: string;
  name: string;
  tagline: string;
  officialUrl: string;
  trackingUrl: string | null;
  bestFor: string;
  coiSpeed: string;
  policyFlexibility: string;
  coverageLines: string[];
  indicativeStartingPrice: string;
  strengths: string[];
  limitations: string[];
  recommendedTrades: string[];
}

export interface AffiliatesData {
  lastVerifiedDate: string;
  subIdParam: string;
  disclosureNote: string;
  vendors: AffiliateVendor[];
}

export interface TradeData {
  slug: string;
  name: string;
  shortName: string;
  riskTier: string;
  glMonthlyLow: number;
  glMonthlyHigh: number;
  wcRatePer100Low: number;
  wcRatePer100High: number;
  typicalLimits: string;
  topVendorIds: string[];
  summary: string;
  coverageChecklist: string[];
  faqs: { q: string; a: string }[];
}

export interface TradeOverride {
  boardFeeNote: string;
  bondAmount: number;
  overrideAppFee?: number;
  overrideInitialFee?: number;
  overrideRenewalFee?: number;
  volumeBondTiers?: boolean;
}

export interface StateData {
  slug: string;
  name: string;
  abbr: string;
  boardName: string;
  boardUrl: string;
  secondaryUrl: string;
  lastVerifiedDate: string;
  statewideGcLicense: boolean;
  licenseCycleYears: number;
  fees: {
    applicationFee: number;
    initialLicenseFeeSole: number;
    initialLicenseFeeEntity: number;
    renewalFeeSole: number;
    renewalFeeEntity: number;
    extraNotes: string;
  };
  bond: {
    required: boolean;
    generalAmount: number;
    specialtyAmount: number;
    llcExtraBond: number;
    ruleSummary: string;
  };
  insurance: {
    glRequiredByBoard: string;
    glMinAmount: number;
    wcRule: string;
    wcMandatoryZeroEmployeesTrades: string[];
  };
  tradeOverrides: Record<string, TradeOverride>;
  faqs: { q: string; a: string }[];
}

const DATA_DIR = path.resolve(process.cwd(), "data");

export function getAffiliates(): AffiliatesData {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "affiliates.json"), "utf8"));
}

export function getTrades(): TradeData[] {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "trades.json"), "utf8"));
}

export function getStates(): StateData[] {
  const statesDir = path.join(DATA_DIR, "states");
  const files = fs.readdirSync(statesDir).filter(f => f.endsWith(".json")).sort();
  return files.map(f => JSON.parse(fs.readFileSync(path.join(statesDir, f), "utf8")));
}

export function buildVendorUrl(vendor: AffiliateVendor, subId: string, subIdParam = "subid"): string {
  const baseUrl = vendor.trackingUrl || vendor.officialUrl;
  try {
    const u = new URL(baseUrl);
    if (vendor.trackingUrl) {
      u.searchParams.set(subIdParam, subId);
    }
    return u.toString();
  } catch {
    return baseUrl;
  }
}

export function formatCurrency(amount: number): string {
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.001;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(amount);
}
