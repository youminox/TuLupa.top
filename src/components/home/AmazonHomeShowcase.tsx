"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  resolveLiveProductMatch,
  type AmazonBundleResult,
} from "@/lib/amazon-creators-client";

interface FlagshipProduct {
  name: string;
  badge: string;
  category: string;
  highlight: string;
  specs: string[];
  queryES: string;
  queryUS: string;
  reviewSlug: string;
  fallbackImage: string;
}

const FLAGSHIP_PRODUCTS: FlagshipProduct[] = [
  {
    name: "TOMLOV DM9 Max",
    badge: "Top Ventas LCD 10.1\"",
    category: "Microscopio Digital HDMI",
    highlight: "Pantalla IPS de 10.1 pulgadas, salida HDMI 1080p y columna alta para monedas enteras y PCB.",
    specs: ["IPS 10.1\" + HDMI", "Columna 25 cm", "Control remoto"],
    queryES: "TOMLOV DM9 Max microscopio digital 10 pulgadas",
    queryUS: "TOMLOV DM9 Max 10.1 inch HDMI digital microscope",
    reviewSlug: "tomlov-dm9-max",
    fallbackImage: "/images/articles/tomlov-dm9-max.webp",
  },
  {
    name: "Andonstar AD407 Pro",
    badge: "Favorito Microsoldadura",
    category: "Taller Electrónico SMD",
    highlight: "Soporte metálico profesional con 160 mm de distancia de trabajo y lente UV protectora frente al flux.",
    specs: ["7\" + HDMI 2160p", "WD 100–160 mm", "Base metálica Pro"],
    queryES: "Andonstar AD407 Pro microscopio HDMI soldadura",
    queryUS: "Andonstar AD407 Pro HDMI soldering microscope",
    reviewSlug: "andonstar-ad407-pro",
    fallbackImage: "/images/articles/andonstar-ad407-pro.webp",
  },
  {
    name: "BelOMO 10x Triplet 21 mm",
    badge: "Estándar Gemológico 10x",
    category: "Lupa de Joyero Acromática",
    highlight: "Óptica Triplet acromática y aplanática de triple cristal con revestimiento antirreflejos sin distorsión.",
    specs: ["10x reales (21 mm)", "Triplet cristal", "Carcasa metálica"],
    queryES: "BelOMO 10x Triplet 21mm lupa",
    queryUS: "BelOMO 10x Triplet 21mm loupe",
    reviewSlug: "belomo-10x-triplet",
    fallbackImage: "/images/articles/belomo-10x-triplet.webp",
  },
  {
    name: "Donegan OptiVISOR DA-5",
    badge: "Referencia Manos Libres",
    category: "Visera Óptica Prismática",
    highlight: "Placas de cristal óptico prismático 2.5x a 20 cm de trabajo para relojería, engaste y modelismo sin fatiga.",
    specs: ["2.5x (5D) cristal", "WD 200 mm", "Apta sobre gafas"],
    queryES: "Donegan OptiVISOR DA-5 lupa",
    queryUS: "Donegan OptiVISOR DA-5 headband magnifier",
    reviewSlug: "donegan-optivisor-da-5",
    fallbackImage: "/images/articles/donegan-optivisor-da-5.webp",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let cancelled = false;

    async function loadShowcase() {
      setLoading(true);
      try {
        const res = await fetchAmazonBundle({
          searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
        });
        if (!cancelled) setBundle(res);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadShowcase();
    return () => {
      cancelled = true;
    };
  }, [region]);

  const enriched = useMemo(() => {
    return FLAGSHIP_PRODUCTS.map((item) => {
      if (region !== "ES") {
        return { item, liveItem: null, alternatives: [] };
      }
      const { liveItem, alternatives } = resolveLiveProductMatch(
        { queryES: item.queryES },
        bundle
      );
      return { item, liveItem, alternatives };
    });
  }, [region, bundle]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    for (const row of enriched) {
      if (row.liveItem?.fetched_at && row.liveItem?.price_display) {
        return formatAmazonFetchedAt(row.liveItem.fetched_at);
      }
    }
    return null;
  }, [region, enriched]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              {region === "ES"
                ? "Selección Estrella · Amazon España"
                : "Selección Estrella · Amazon USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Equipos referencia en Amazon.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Los 4 equipos ópticos y digitales más recomendados por nuestra redacción técnica para
              microsoldadura SMD, monedas, gemología y trabajo manos libres.
            </p>
          </div>
          <Link href="/selector-de-aumentos/" className="more">
            Calcular mi equipo ideal
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {enriched.map(({ item, liveItem, alternatives }) => {
            const isES = region === "ES";
            const liveImg = isES
              ? liveItem?.image_large_url || liveItem?.image_medium_url || null
              : null;
            const useLiveImg = Boolean(liveImg && !failedImages[item.name]);
            const showStrictLivePrice = Boolean(
              isES && liveItem && liveItem.price_display && !liveItem.is_out_of_stock
            );
            const isOutOfStock = Boolean(isES && liveItem?.is_out_of_stock);
            const topAlternative = isOutOfStock
              ? alternatives.find((a) => a.in_stock && !a.is_out_of_stock) || null
              : null;

            return (
              <div
                key={item.name}
                className="flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#100d0c]/14 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  {/* Image container: Crisp white frame for Amazon HD image, editorial WebP fallback */}
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center border-b border-[#100d0c]/10 bg-white p-4">
                    {useLiveImg && liveImg ? (
                      <img
                        src={liveImg}
                        alt={liveItem?.title || item.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.name]: true }))
                        }
                        className="max-h-44 w-full object-contain"
                      />
                    ) : (
                      <img
                        src={item.fallbackImage}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full rounded-xl object-cover"
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-[#c8101a] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white shadow-xs">
                      {item.badge}
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                      {item.category}
                    </p>
                    <h3 className="mt-1 text-xl font-black tracking-tight text-[#100d0c]">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/78">
                      {item.highlight}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.specs.map((spec) => (
                        <span
                          key={spec}
                          className="rounded-lg bg-[#f6eee9] px-2 py-0.5 font-mono text-[10px] font-bold text-[#100d0c]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 border-t border-[#100d0c]/10 bg-[#faf6f3] p-5">
                  {/* Strict Hybrid Mode: Live EUR price + discount + stock ONLY when ES & live */}
                  {showStrictLivePrice && liveItem ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="text-xl font-black text-[#100d0c]">
                          {liveItem.price_display}
                        </span>
                        {liveItem.list_price_display &&
                          liveItem.list_price_display !== liveItem.price_display && (
                            <span className="text-xs font-semibold text-[#100d0c]/45 line-through">
                              {liveItem.list_price_display}
                            </span>
                          )}
                      </div>
                      <div className="flex items-center gap-1.5">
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
                  ) : isOutOfStock ? (
                    <div className="rounded-xl border border-amber-400/70 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                      <p className="font-bold">⚠ Temporalmente sin stock en Amazon.es</p>
                      {topAlternative && (
                        <a
                          href={
                            topAlternative.detail_page_url ||
                            `https://www.amazon.es/dp/${topAlternative.asin}?tag=charlielingan-21`
                          }
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mt-1 block font-bold text-[#c8101a] underline"
                        >
                          Alternativa en stock: {(topAlternative.title || "").slice(0, 42)}…
                        </a>
                      )}
                    </div>
                  ) : (
                    isES &&
                    loading && (
                      <div className="h-6 w-24 animate-pulse rounded-full bg-[#ece0d8]" />
                    )
                  )}

                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={liveItem?.asin}
                    directUrlES={isES ? liveItem?.detail_page_url : null}
                    compact
                    className="w-full"
                    label={
                      showStrictLivePrice
                        ? "Ver oferta en Amazon.es"
                        : isES
                          ? "Ver precio en Amazon.es"
                          : "Ver precio en Amazon"
                    }
                  />

                  <Link
                    href={`/${item.reviewSlug}/`}
                    className="block text-center font-mono text-[11px] font-bold text-[#100d0c]/75 underline-offset-4 hover:text-[#c8101a] hover:underline"
                  >
                    Leer análisis técnico →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {latestFetchedAt && (
          <p className="mt-5 text-[11px] leading-relaxed text-[#100d0c]/60">
            * Precios y disponibilidad en Amazon España actualizados el {latestFetchedAt}. Sujetos a
            cambios en Amazon.es. En calidad de Afiliado de Amazon, TuLupa.top obtiene ingresos por
            compras adscritas.
          </p>
        )}
      </div>
    </section>
  );
}
