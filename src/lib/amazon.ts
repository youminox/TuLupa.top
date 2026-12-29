export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonRegion = "ES" | "US";

export const REGION_STORAGE_KEY = "tulupa_amazon_region";
export const REGION_EVENT = "tulupa-region-change";

export function detectUserAmazonRegion(): AmazonRegion {
  if (typeof window === "undefined") return "ES";
  try {
    const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === "ES" || saved === "US") return saved;
  } catch {
    // ignore storage errors
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function setUserAmazonRegion(region: AmazonRegion): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REGION_STORAGE_KEY, region);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(REGION_EVENT, { detail: region }));
}

export interface AmazonLinkInput {
  queryES: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
}

export function buildAmazonAffiliateUrl(
  input: AmazonLinkInput,
  region: AmazonRegion
): string {
  if (region === "ES") {
    if (input.asinES) {
      return `https://www.amazon.es/dp/${input.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(input.queryES);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (input.asinUS) {
    return `https://www.amazon.com/dp/${input.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(input.queryUS || input.queryES);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

export function getRegionLabel(region: AmazonRegion): string {
  return region === "ES" ? "Amazon España (EUR)" : "Amazon USA / Latam (USD)";
}
