"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  formatAmazonFetchedAt,
  type AmazonLiveProduct,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index: number;
  region?: AmazonRegion;
  liveProduct?: AmazonLiveProduct | null;
  liveLoading?: boolean;
  alternatives?: AmazonLiveProduct[];
  variations?: AmazonVariation[];
  variationDimensions?: string[];
}

export default function AmazonProductCard({
  product,
  index,
  region: regionProp,
  liveProduct = null,
  liveLoading = false,
  alternatives = [],
  variations = [],
  variationDimensions = [],
}: AmazonProductCardProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonRegion>(regionProp || "ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (regionProp) {
      setInternalRegion(regionProp);
      return;
    }
    setInternalRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setInternalRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionProp]);

  const region = regionProp || internalRegion;
  const isES = region === "ES";

  const activeVariation =
    isES && variations.length > 1 && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  useEffect(() => {
    setImgFailed(false);
  }, [selectedVariationAsin, liveProduct?.asin, region]);

  // Effective live display fields — strictly ES + live only
  const displayImageUrl = isES
    ? activeVariation?.image_url ||
      liveProduct?.image_large_url ||
      liveProduct?.image_medium_url ||
      null
    : null;

  const displayPrice = isES
    ? activeVariation
      ? activeVariation.price_display
      : liveProduct?.price_display || null
    : null;

  const displayListPrice = isES
    ? activeVariation
      ? activeVariation.list_price_display
      : liveProduct?.list_price_display || null
    : null;

  const displaySavingsPct = isES
    ? activeVariation
      ? activeVariation.savings_percentage
      : liveProduct?.savings_percentage || null
    : null;

  const displayInStock = isES
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveProduct?.in_stock)
    : false;

  const displayOutOfStock = isES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveProduct?.is_out_of_stock)
    : false;

  const displayDirectUrlES = isES
    ? activeVariation?.detail_page_url || liveProduct?.detail_page_url || null
    : null;

  const showStrictLivePrice = Boolean(isES && displayPrice && !displayOutOfStock);
  const fetchedLabel = isES ? formatAmazonFetchedAt(liveProduct?.fetched_at) : null;
  const inStockAlternatives = isES
    ? alternatives.filter((a) => a.in_stock && !a.is_out_of_stock).slice(0, 3)
    : [];

  return (
    <div className="rounded-[1.75rem] border border-[#100d0c]/14 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:p-8">
      <div className="grid gap-6 border-b border-[#100d0c]/10 pb-6 md:grid-cols-12 md:items-start">
        {/* Live HD Amazon Image in Crisp White Frame (ES Live) */}
        {displayImageUrl && !imgFailed && (
          <div className="md:col-span-4 lg:col-span-3">
            <a
              href={displayDirectUrlES || undefined}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex aspect-square w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-4 shadow-xs transition-transform duration-300 hover:scale-[1.02]"
            >
              <img
                src={displayImageUrl}
                alt={activeVariation?.title || liveProduct?.title || product.name}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="max-h-44 w-full object-contain"
              />
            </a>
          </div>
        )}

        <div
          className={
            displayImageUrl && !imgFailed
              ? "space-y-2 md:col-span-8 lg:col-span-9"
              : "space-y-2 md:col-span-12"
          }
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                  #{index + 1}
                </span>
                {product.badge && (
                  <span className="rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {showStrictLivePrice && displayInStock && (
                  <span className="rounded-full bg-emerald-100 px-3 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {displayOutOfStock && (
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                    Temporalmente sin stock
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                {product.name}
              </h3>
              <p className="text-sm font-bold text-[#7a4a00]">Ideal para: {product.bestFor}</p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              {/* STRICT HYBRID MODE: Live Price ONLY in ES with live price_display */}
              {showStrictLivePrice ? (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {displayPrice}
                  </span>
                  {displayListPrice && displayListPrice !== displayPrice && (
                    <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                      {displayListPrice}
                    </span>
                  )}
                  {displaySavingsPct && displaySavingsPct > 0 && (
                    <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
                      -{displaySavingsPct}%
                    </span>
                  )}
                </div>
              ) : (
                isES &&
                liveLoading && (
                  <div className="h-7 w-28 animate-pulse rounded-full bg-[#f6eee9]" />
                )
              )}

              <AmazonButton
                queryES={product.queryES}
                queryUS={product.queryUS}
                asinES={activeVariation?.asin || liveProduct?.asin || product.asinES}
                asinUS={product.asinUS}
                directUrlES={displayDirectUrlES}
                label={
                  showStrictLivePrice
                    ? "Ver oferta en Amazon España"
                    : region === "ES"
                      ? "Ver precio en Amazon España"
                      : "Ver precio en Amazon USA / Latam"
                }
              />
            </div>
          </div>

          {/* Interactive GetVariations Selector (only ES when variations.length > 1) */}
          {isES && variations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9]/70 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/75">
                {variationDimensions.length > 0
                  ? `Variantes disponibles (${variationDimensions.join(" / ")}):`
                  : "Variantes disponibles en Amazon España:"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variations.slice(0, 6).map((v) => {
                  const isSelected =
                    (activeVariation?.asin || liveProduct?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                        isSelected
                          ? "border-[#100d0c] bg-[#100d0c] text-white shadow-xs"
                          : "border-[#100d0c]/18 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && !v.is_out_of_stock && (
                        <span className="ml-1.5 opacity-80">· {v.price_display}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-Stock Amber Alert + Automatic In-Stock Alternatives */}
          {displayOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-400/70 bg-amber-50 p-4">
              <p className="text-xs font-black uppercase tracking-wide text-amber-900">
                ⚠ Temporalmente sin stock en Amazon España
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/85">
                Este modelo concreto no muestra disponibilidad inmediata ahora mismo en Amazon.es.
                {inStockAlternatives.length > 0
                  ? " Aquí tienes alternativas equivalentes actualmente en stock:"
                  : " Puedes comprobar disponibilidad o versiones equivalentes directamente en Amazon."}
              </p>

              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {inStockAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={
                        alt.detail_page_url ||
                        `https://www.amazon.es/dp/${alt.asin}?tag=charlielingan-21`
                      }
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-amber-900/15 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                    >
                      {(alt.image_medium_url || alt.image_large_url) && (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                          <img
                            src={alt.image_medium_url || alt.image_large_url || ""}
                            alt={alt.title || "Alternativa en stock"}
                            loading="lazy"
                            className="max-h-10 max-w-10 object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[11px] font-bold leading-snug text-[#100d0c]">
                          {alt.title || alt.asin}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5">
                          {alt.price_display && (
                            <span className="font-mono text-xs font-black text-[#c8101a]">
                              {alt.price_display}
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold text-emerald-700">
                            ✓ En stock
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-xl border border-[#100d0c]/12 bg-[#f6eee9] px-3 py-1.5 font-mono text-xs font-bold text-[#100d0c]"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-5 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro) => (
              <li key={pro} className="flex items-start gap-2">
                <span className="font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-900/15 bg-rose-50/60 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-rose-900">
            Aspectos a mejorar
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con) => (
              <li key={con} className="flex items-start gap-2">
                <span className="font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs font-semibold text-[#100d0c]/60">
          {showStrictLivePrice && fetchedLabel
            ? `Precio y disponibilidad en Amazon España actualizados el ${fetchedLabel} (sujetos a cambios).`
            : "Disponibilidad verificada en Amazon España (EUR) y Amazon USA/Latam (USD)"}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeVariation?.asin || liveProduct?.asin || product.asinES}
          asinUS={product.asinUS}
          directUrlES={displayDirectUrlES}
          compact
          label={showStrictLivePrice ? "Comprar en Amazon.es" : "Consultar oferta actual"}
        />
      </div>
    </div>
  );
}
