import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: "ES";
  partner_tag: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonVariation[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_QUERIES_PER_BUNDLE = 6;
const MAX_ASINS_PER_BUNDLE = 10;

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariation[] }>
>();
const inFlightRequests = new Map<string, Promise<AmazonBundleResult>>();

function getValidCache<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const hit = map.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return hit.value;
}

function setValidCache<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_CACHE_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postSingleBundle(params: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
}): Promise<AmazonBundleResult> {
  const dedupeKey = JSON.stringify({
    a: [...params.asins].sort(),
    q: [...params.searchQueries].sort(),
    v: params.variationAsin || "",
  });

  const existing = inFlightRequests.get(dedupeKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResult> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asins: params.asins,
          search_queries: params.searchQueries,
          variation_asin: params.variationAsin || undefined,
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          live: false,
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          items: {},
          searches: {},
          dimensions: [],
          variations: [],
          reason: `http_${res.status}`,
        };
      }

      const data = (await res.json()) as Partial<AmazonBundleResult>;
      const items = data.items || {};
      const searches = data.searches || {};
      const dimensions = Array.isArray(data.dimensions) ? data.dimensions : [];
      const variations = Array.isArray(data.variations) ? data.variations : [];

      for (const [asin, prod] of Object.entries(items)) {
        if (prod && prod.asin) {
          setValidCache(itemCache, asin.toUpperCase(), prod);
        }
      }
      for (const [q, list] of Object.entries(searches)) {
        if (Array.isArray(list)) {
          setValidCache(searchCache, q.trim().toLowerCase(), list);
          for (const prod of list) {
            if (prod?.asin) setValidCache(itemCache, prod.asin.toUpperCase(), prod);
          }
        }
      }
      if (params.variationAsin && ASIN_RE.test(params.variationAsin)) {
        setValidCache(variationCache, params.variationAsin, { dimensions, variations });
      }

      return {
        ok: Boolean(data.ok),
        live: Boolean(data.live),
        country: "ES",
        partner_tag: data.partner_tag || AMAZON_TAG_ES,
        items,
        searches,
        dimensions,
        variations,
        reason: data.reason,
      };
    } catch (err) {
      return {
        ok: false,
        live: false,
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
        reason: err instanceof Error ? err.message : "network_error",
      };
    } finally {
      inFlightRequests.delete(dedupeKey);
    }
  })();

  inFlightRequests.set(dedupeKey, promise);
  return promise;
}

/**
 * Fetches live Amazon Spain (ES) product details, search results (auto-chunked in batches of 6),
 * and optional product variations, using in-memory caching and in-flight deduplication.
 */
export async function fetchAmazonBundle(options: {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
}): Promise<AmazonBundleResult> {
  const cleanAsins = Array.from(
    new Set(
      (options.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );

  const cleanQueries = Array.from(
    new Set(
      (options.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );

  const cleanVarAsin =
    options.variationAsin && ASIN_RE.test(options.variationAsin.trim().toUpperCase())
      ? options.variationAsin.trim().toUpperCase()
      : undefined;

  const mergedItems: Record<string, AmazonLiveProduct> = {};
  const mergedSearches: Record<string, AmazonLiveProduct[]> = {};
  let mergedDimensions: string[] = [];
  let mergedVariations: AmazonVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const cached = getValidCache(itemCache, asin);
    if (cached) mergedItems[asin] = cached;
    else missingAsins.push(asin);
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const cached = getValidCache(searchCache, q.toLowerCase());
    if (cached) mergedSearches[q] = cached;
    else missingQueries.push(q);
  }

  let needVariationsFor: string | undefined;
  if (cleanVarAsin) {
    const cachedVar = getValidCache(variationCache, cleanVarAsin);
    if (cachedVar) {
      mergedDimensions = cachedVar.dimensions;
      mergedVariations = cachedVar.variations;
    } else {
      needVariationsFor = cleanVarAsin;
    }
  }

  if (missingAsins.length > 0 || missingQueries.length > 0 || needVariationsFor) {
    const asinChunks = missingAsins.length > 0 ? chunkArray(missingAsins, MAX_ASINS_PER_BUNDLE) : [[]];
    const queryChunks =
      missingQueries.length > 0 ? chunkArray(missingQueries, MAX_QUERIES_PER_BUNDLE) : [[]];
    const totalCalls = Math.max(asinChunks.length, queryChunks.length, needVariationsFor ? 1 : 0);

    const promises: Promise<AmazonBundleResult>[] = [];
    for (let i = 0; i < totalCalls; i++) {
      promises.push(
        postSingleBundle({
          asins: asinChunks[i] || [],
          searchQueries: queryChunks[i] || [],
          variationAsin: i === 0 ? needVariationsFor : undefined,
        })
      );
    }

    const results = await Promise.all(promises);
    for (const r of results) {
      Object.assign(mergedItems, r.items);
      Object.assign(mergedSearches, r.searches);
      if (r.variations.length > 0) {
        mergedVariations = r.variations;
        mergedDimensions = r.dimensions;
      }
    }
  }

  const hasLive =
    Object.keys(mergedItems).length > 0 ||
    Object.values(mergedSearches).some((arr) => arr.length > 0) ||
    mergedVariations.length > 0;

  return {
    ok: true,
    live: hasLive,
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    items: mergedItems,
    searches: mergedSearches,
    dimensions: mergedDimensions,
    variations: mergedVariations,
  };
}

export async function fetchAmazonVariations(
  asin: string
): Promise<{ dimensions: string[]; variations: AmazonVariation[] }> {
  const clean = String(asin || "").trim().toUpperCase();
  if (!ASIN_RE.test(clean)) return { dimensions: [], variations: [] };

  const cached = getValidCache(variationCache, clean);
  if (cached) return cached;

  const res = await fetchAmazonBundle({ variationAsin: clean });
  return { dimensions: res.dimensions, variations: res.variations };
}

export async function fetchAmazonSearch(
  keywords: string
): Promise<AmazonLiveProduct[]> {
  const clean = String(keywords || "").trim();
  if (!clean) return [];

  const cached = getValidCache(searchCache, clean.toLowerCase());
  if (cached) return cached;

  const res = await fetchAmazonBundle({ searchQueries: [clean] });
  return res.searches[clean] || [];
}

/**
 * Resolves the best live ES match for a catalog item and returns automatic
 * in-stock alternatives from the search bucket if the primary item is out of stock.
 */
export function resolveLiveProductMatch(
  input: { asinES?: string; queryES: string },
  bundle: AmazonBundleResult | null
): {
  liveItem: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
} {
  if (!bundle) return { liveItem: null, alternatives: [] };

  const cleanAsin = input.asinES ? input.asinES.trim().toUpperCase() : "";
  const searchList = bundle.searches[input.queryES] || [];

  let liveItem: AmazonLiveProduct | null = null;
  if (cleanAsin && bundle.items[cleanAsin]) {
    liveItem = bundle.items[cleanAsin];
  } else if (searchList.length > 0) {
    liveItem = searchList.find((item) => item.in_stock && !item.is_out_of_stock) || searchList[0];
  }

  const alternatives = searchList.filter(
    (item) =>
      item.asin !== liveItem?.asin &&
      item.in_stock &&
      !item.is_out_of_stock
  );

  return { liveItem, alternatives };
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
}
