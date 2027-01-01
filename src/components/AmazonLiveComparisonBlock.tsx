"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  resolveLiveProductMatch,
  type AmazonBundleResult,
  type AmazonLiveProduct,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
  sectionId?: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
  sectionId = "modelos-analizados",
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [extraAlternatives, setExtraAlternatives] = useState<
    Record<string, AmazonLiveProduct[]>
  >({});
  const [primaryVariations, setPrimaryVariations] = useState<{
    asin: string;
    dimensions: string[];
    variations: AmazonVariation[];
  } | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const productSignature = useMemo(
    () => products.map((p) => `${p.asinES || ""}|${p.queryES}`).join("::"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let cancelled = false;

    async function loadLive() {
      setLoading(true);
      try {
        const asins = products
          .map((p) => p.asinES)
          .filter((a): a is string => Boolean(a && a.trim()));
        const searchQueries = products
          .map((p) => p.queryES)
          .filter((q): q is string => Boolean(q && q.trim()));
        const firstAsin = products[0]?.asinES;

        const res = await fetchAmazonBundle({
          asins,
          searchQueries,
          variationAsin: firstAsin,
        });
        if (cancelled) return;
        setBundle(res);

        // Resolve variations for the #1 product if it was found via SearchItems
        const firstMatch = resolveLiveProductMatch(products[0], res);
        const targetVarAsin = firstAsin || firstMatch.liveItem?.asin;

        if (res.variations.length > 1 && targetVarAsin) {
          setPrimaryVariations({
            asin: targetVarAsin,
            dimensions: res.dimensions,
            variations: res.variations,
          });
        } else if (targetVarAsin && !firstAsin) {
          const varRes = await fetchAmazonVariations(targetVarAsin);
          if (!cancelled && varRes.variations.length > 1) {
            setPrimaryVariations({
              asin: targetVarAsin,
              dimensions: varRes.dimensions,
              variations: varRes.variations,
            });
          }
        }

        // If any resolved product is out of stock with no in-stock alternatives yet, query a fallback SearchItems
        const oosWithoutAlts = products.filter((prod) => {
          const m = resolveLiveProductMatch(prod, res);
          return m.liveItem?.is_out_of_stock && m.alternatives.length === 0;
        });

        if (oosWithoutAlts.length > 0) {
          const nextAlts: Record<string, AmazonLiveProduct[]> = {};
          await Promise.all(
            oosWithoutAlts.slice(0, 2).map(async (prod) => {
              const fallbackQuery = prod.category || prod.name.split(" ").slice(0, 3).join(" ");
              const altItems = await fetchAmazonSearch(fallbackQuery);
              const inStock = altItems.filter((a) => a.in_stock && !a.is_out_of_stock);
              if (inStock.length > 0) {
                nextAlts[prod.name] = inStock.slice(0, 3);
              }
            })
          );
          if (!cancelled && Object.keys(nextAlts).length > 0) {
            setExtraAlternatives((prev) => ({ ...prev, ...nextAlts }));
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadLive();
    return () => {
      cancelled = true;
    };
  }, [region, productSignature, products]);

  const resolvedRows = useMemo(() => {
    return products.map((product) => {
      if (region !== "ES") {
        return { product, liveItem: null, alternatives: [] as AmazonLiveProduct[] };
      }
      const { liveItem, alternatives } = resolveLiveProductMatch(product, bundle);
      const mergedAlts =
        alternatives.length > 0 ? alternatives : extraAlternatives[product.name] || [];
      return { product, liveItem, alternatives: mergedAlts };
    });
  }, [products, region, bundle, extraAlternatives]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    for (const row of resolvedRows) {
      if (row.liveItem?.fetched_at && row.liveItem?.price_display) {
        return formatAmazonFetchedAt(row.liveItem.fetched_at);
      }
    }
    return null;
  }, [region, resolvedRows]);

  const hasAnyLiveES = Boolean(
    region === "ES" &&
      resolvedRows.some((r) => r.liveItem && (r.liveItem.price_display || r.liveItem.image_large_url))
  );

  return (
    <section id={sectionId} className="scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#100d0c] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ece0d8]">
              {region === "ES"
                ? hasAnyLiveES
                  ? "Amazon España · Datos en vivo"
                  : "Amazon España (EUR)"
                : "Amazon USA / Latam (USD)"}
            </span>
            {region === "ES" && loading && (
              <span className="font-mono text-[11px] font-bold text-[#c8101a]">
                Consultando disponibilidad…
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
        </div>

        {/* Toggle: Tarjetas / Tabla Comparativa */}
        {products.length > 1 && (
          <div
            role="tablist"
            aria-label="Modo de visualización de productos"
            className="inline-flex items-center rounded-full border border-[#100d0c]/15 bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-4 py-1.5 text-xs font-black transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-4 py-1.5 text-xs font-black transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {resolvedRows.map(({ product, liveItem, alternatives }, idx) => {
            const cardVariations =
              idx === 0 &&
              primaryVariations &&
              (!liveItem?.asin || primaryVariations.asin === liveItem.asin)
                ? primaryVariations.variations
                : [];
            const cardDimensions =
              idx === 0 && primaryVariations ? primaryVariations.dimensions : [];

            return (
              <AmazonProductCard
                key={product.name}
                product={product}
                index={idx}
                region={region}
                liveProduct={liveItem}
                liveLoading={loading}
                alternatives={alternatives}
                variations={cardVariations}
                variationDimensions={cardDimensions}
              />
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/14 bg-white shadow-sm">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs uppercase">Ideal para</th>
                <th className="px-4 py-3.5 font-mono text-xs uppercase">Clave técnica</th>
                <th className="px-4 py-3.5 font-mono text-xs uppercase">
                  {region === "ES" ? "Amazon.es" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3.5 text-right font-mono text-xs uppercase">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {resolvedRows.map(({ product, liveItem }, idx) => {
                const isESLivePrice = Boolean(
                  region === "ES" &&
                    liveItem &&
                    liveItem.price_display &&
                    !liveItem.is_out_of_stock
                );
                const thumb =
                  region === "ES"
                    ? liveItem?.image_medium_url || liveItem?.image_large_url || null
                    : null;

                return (
                  <tr
                    key={product.name}
                    className="align-middle transition-colors hover:bg-[#f6eee9]/55"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {thumb && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={thumb}
                              alt={product.name}
                              loading="lazy"
                              className="max-h-11 max-w-11 object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-[#c8101a]">
                              #{idx + 1}
                            </span>
                            {product.badge && (
                              <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 font-black text-[#100d0c]">{product.name}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs leading-relaxed text-[#100d0c]/82">
                      {product.bestFor}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(product.keySpecs || []).slice(0, 3).map((spec) => (
                          <span
                            key={spec}
                            className="rounded-lg bg-[#f6eee9] px-2 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {isESLivePrice && liveItem ? (
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="font-black text-[#100d0c]">
                              {liveItem.price_display}
                            </span>
                            {liveItem.list_price_display &&
                              liveItem.list_price_display !== liveItem.price_display && (
                                <span className="text-xs text-[#100d0c]/45 line-through">
                                  {liveItem.list_price_display}
                                </span>
                              )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {liveItem.savings_percentage && liveItem.savings_percentage > 0 && (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                                -{liveItem.savings_percentage}%
                              </span>
                            )}
                            {liveItem.in_stock && (
                              <span className="font-mono text-[10px] font-bold text-emerald-700">
                                ✓ En stock
                              </span>
                            )}
                          </div>
                        </div>
                      ) : region === "ES" && liveItem?.is_out_of_stock ? (
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                          Sin stock
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-semibold text-[#100d0c]/60">
                          Consultar en Amazon
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <AmazonButton
                        queryES={product.queryES}
                        queryUS={product.queryUS}
                        asinES={liveItem?.asin || product.asinES}
                        asinUS={product.asinUS}
                        directUrlES={region === "ES" ? liveItem?.detail_page_url : null}
                        compact
                        label="Ver en Amazon"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {latestFetchedAt && (
        <p className="text-[11px] leading-relaxed text-[#100d0c]/60">
          * Precios y disponibilidad de Amazon España actualizados el {latestFetchedAt}. Los precios
          y la disponibilidad de los productos pueden variar en el momento de la compra en Amazon.es.
        </p>
      )}
    </section>
  );
}
