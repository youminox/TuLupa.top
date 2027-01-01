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
  resolveLiveProductMatch,
  type AmazonBundleResult,
} from "@/lib/amazon-creators-client";
import {
  OPTICAL_TASKS,
  SELECTOR_PRODUCTS,
  type BudgetTierId,
  type ViewFormatId,
  type WorkingDistanceId,
} from "@/lib/optics-selector-data";
import { openChatWithPrompt, SELECTOR_PRESET_EVENT } from "@/lib/chat-constants";

const WD_OPTIONS: { id: WorkingDistanceId; label: string; desc: string }[] = [
  { id: "short", label: "Corta (0 – 25 mm)", desc: "Gemas, sellos, portaobjetos, piel o bolsillo" },
  { id: "medium", label: "Media (30 – 90 mm)", desc: "Lectura sobre mesa, monedas o minerales 3D" },
  { id: "wide", label: "Amplia (100 – 200+ mm)", desc: "Espacio libre para cautín, pinzas o pinceles" },
];

const FORMAT_OPTIONS: { id: ViewFormatId; label: string; desc: string }[] = [
  { id: "hands-free", label: "Manos libres", desc: "Diadema óptica, visera o lámpara de mesa" },
  { id: "digital-screen", label: "Pantalla / PC / Móvil", desc: "LCD integrada, HDMI 4K o sonda USB/WiFi" },
  { id: "optical-direct", label: "Óptica directa", desc: "Lupa Triplet, ocular 3D o lectura sin latencia" },
];

const BUDGET_OPTIONS: { id: BudgetTierId; label: string }[] = [
  { id: "budget", label: "< 35 €/USD" },
  { id: "mid", label: "35 – 110 €/USD" },
  { id: "advanced", label: "110 – 250 €/USD" },
  { id: "pro", label: "250+ €/USD" },
];

export default function OpticalMagnifierSelector({
  publishedSlugs = [],
  standalone = false,
}: {
  publishedSlugs?: string[];
  standalone?: boolean;
}) {
  const [taskId, setTaskId] = useState<string>("microsoldadura-smd");
  const [wd, setWd] = useState<WorkingDistanceId>("wide");
  const [format, setFormat] = useState<ViewFormatId>("digital-screen");
  const [budget, setBudget] = useState<BudgetTierId>("advanced");

  // Quick Diopters <-> Magnification <-> Focal Length Converter
  const [diopters, setDiopters] = useState<number>(5);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveBundle, setLiveBundle] = useState<AmazonBundleResult | null>(null);

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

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
    const onPreset = (e: Event) => {
      const custom = e as CustomEvent<{ taskId?: string }>;
      const nextId = custom.detail?.taskId;
      if (!nextId) return;
      const found = OPTICAL_TASKS.find((t) => t.id === nextId);
      if (found) {
        setTaskId(found.id);
        setWd(found.defaultWd);
        setFormat(found.defaultFormat);
      }
    };
    window.addEventListener(SELECTOR_PRESET_EVENT, onPreset);
    return () => window.removeEventListener(SELECTOR_PRESET_EVENT, onPreset);
  }, []);

  const selectedTask = useMemo(
    () => OPTICAL_TASKS.find((t) => t.id === taskId) || OPTICAL_TASKS[0],
    [taskId]
  );

  function handleSelectTask(nextId: string) {
    const found = OPTICAL_TASKS.find((t) => t.id === nextId);
    if (!found) return;
    setTaskId(found.id);
    setWd(found.defaultWd);
    setFormat(found.defaultFormat);
  }

  const recommendations = useMemo(() => {
    const budgetOrder: BudgetTierId[] = ["budget", "mid", "advanced", "pro"];
    const targetBudgetIdx = budgetOrder.indexOf(budget);

    return [...SELECTOR_PRODUCTS]
      .map((prod) => {
        let score = 0;
        if (prod.taskIds.includes(taskId)) score += 50;
        if (prod.formats.includes(format)) score += 24;
        if (prod.wdLevels.includes(wd)) score += 18;
        const pIdx = budgetOrder.indexOf(prod.priceTier);
        const diff = Math.abs(pIdx - targetBudgetIdx);
        if (diff === 0) score += 20;
        else if (diff === 1) score += 10;
        return { prod, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.prod);
  }, [taskId, wd, format, budget]);

  useEffect(() => {
    if (region !== "ES" || recommendations.length === 0) return;
    let cancelled = false;
    void fetchAmazonBundle({
      searchQueries: recommendations.map((r) => r.queryES),
    }).then((res) => {
      if (!cancelled) setLiveBundle(res);
    });
    return () => {
      cancelled = true;
    };
  }, [region, recommendations]);

  // Optical math for converter
  const magCommercial = (diopters / 4 + 1).toFixed(2);
  const magOptical = (diopters / 4).toFixed(2);
  const focalMm = Math.round(1000 / Math.max(1, diopters));

  return (
    <section
      id="selector"
      className={`relative z-10 scroll-mt-24 bg-[#100d0c] text-[#ece0d8] ${
        standalone ? "pb-24 pt-28 sm:pt-32" : "py-20 sm:py-28"
      }`}
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Selector Óptico Interactivo · Calibrado por Aplicación
          </span>
          {standalone ? (
            <h1 className="mt-4 text-4xl font-black leading-[0.94] tracking-[-0.045em] text-white sm:text-6xl">
              Calcula el aumento real y el equipo óptico ideal.
            </h1>
          ) : (
            <h2 className="mt-4 text-4xl font-black leading-[0.94] tracking-[-0.045em] text-white sm:text-6xl">
              ¿Qué aumento y equipo necesitas realmente?
            </h2>
          )}
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80 sm:text-lg">
            Selecciona el objeto que deseas observar, la distancia de trabajo que necesitas para
            tus manos o herramientas y tu presupuesto. Calculamos al instante los aumentos reales,
            dioptrías, campo de visión y modelos verificados en Amazon.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Column: 4-Step Interactive Controls */}
          <div className="space-y-6 rounded-[2rem] border border-white/12 bg-[#1a1514] p-6 sm:p-8 lg:col-span-6">
            {/* Step 1: Object / Task */}
            <div>
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                1. ¿Qué objeto o tarea vas a observar?
              </label>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {OPTICAL_TASKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTask(t.id)}
                    className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                      taskId === t.id
                        ? "border-[#c8101a] bg-[#c8101a] text-white shadow-lg"
                        : "border-white/12 bg-white/5 text-[#ece0d8]/85 hover:border-white/35 hover:bg-white/10"
                    }`}
                  >
                    {t.shortLabel}
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-[#ece0d8]/65">
                Ejemplos: <span className="text-[#ece0d8]/90">{selectedTask.objectExamples}</span>
              </p>
            </div>

            {/* Step 2: Working Distance */}
            <div>
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                2. Distancia de trabajo requerida (lente → objeto)
              </label>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {WD_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWd(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      wd === opt.id
                        ? "border-white bg-white text-[#100d0c]"
                        : "border-white/12 bg-white/5 text-[#ece0d8] hover:border-white/35"
                    }`}
                  >
                    <p className="text-xs font-black">{opt.label}</p>
                    <p
                      className={`mt-1 text-[11px] leading-snug ${
                        wd === opt.id ? "text-[#100d0c]/75" : "text-[#ece0d8]/65"
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Ergonomic Format */}
            <div>
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                3. Formato de observación preferido
              </label>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormat(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      format === opt.id
                        ? "border-white bg-white text-[#100d0c]"
                        : "border-white/12 bg-white/5 text-[#ece0d8] hover:border-white/35"
                    }`}
                  >
                    <p className="text-xs font-black">{opt.label}</p>
                    <p
                      className={`mt-1 text-[11px] leading-snug ${
                        format === opt.id ? "text-[#100d0c]/75" : "text-[#ece0d8]/65"
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Budget */}
            <div>
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                4. Presupuesto orientativo
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBudget(opt.id)}
                    className={`rounded-full border px-3 py-2 text-xs font-black transition-all ${
                      budget === opt.id
                        ? "border-[#c8101a] bg-[#c8101a] text-white"
                        : "border-white/15 bg-white/5 text-[#ece0d8] hover:border-white/40"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Built-in Diopters <-> Magnification <-> Focal Length Converter */}
            <div className="rounded-2xl border border-white/12 bg-[#100d0c] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff9da2]">
                  Conversor Rápido: Dioptrías (D) ↔ Aumentos (X) ↔ Distancia Focal
                </p>
                <span className="rounded-full bg-[#c8101a] px-2.5 py-0.5 font-mono text-xs font-black text-white">
                  {diopters} Dioptrías
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={40}
                step={1}
                value={diopters}
                onChange={(e) => setDiopters(Number(e.target.value))}
                aria-label="Seleccionar dioptrías de la lupa"
                className="mt-3 w-full accent-[#c8101a]"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/6 p-2.5">
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/65">
                    Aumento (D/4 + 1)
                  </p>
                  <p className="mt-0.5 text-lg font-black text-white">{magCommercial}x</p>
                </div>
                <div className="rounded-xl bg-white/6 p-2.5">
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/65">
                    Óptico puro (D/4)
                  </p>
                  <p className="mt-0.5 text-lg font-black text-white">{magOptical}x</p>
                </div>
                <div className="rounded-xl bg-white/6 p-2.5">
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/65">
                    Focal (1000/D)
                  </p>
                  <p className="mt-0.5 text-lg font-black text-white">{focalMm} mm</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Instant Technical Prescription & Real Amazon Matches */}
          <div className="space-y-6 lg:col-span-6">
            {/* Optical Prescription Card */}
            <div className="rounded-[2rem] border border-white/15 bg-[#ece0d8] p-6 text-[#100d0c] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                  Diagnóstico Óptico Recomendado
                </span>
                <Link
                  href={`/categoria/${selectedTask.clusterId}/`}
                  className="font-mono text-xs font-black text-[#c8101a] underline"
                >
                  Ver categoría completa →
                </Link>
              </div>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                {selectedTask.label}
              </h3>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                    Aumento Óptico Real
                  </p>
                  <p className="mt-1 text-base font-black text-[#100d0c]">
                    {selectedTask.recommendedMagX}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                    Distancia de Trabajo (WD)
                  </p>
                  <p className="mt-1 text-base font-black text-[#100d0c]">
                    {selectedTask.minWorkingDistanceMm}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#7a4a00]">
                    Campo de Visión (FOV)
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#100d0c]">
                    {selectedTask.fieldOfViewMm}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#100d0c]/65">
                    Iluminación Recomendada
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#100d0c]">
                    {selectedTask.idealLighting}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[#c8101a]/25 bg-[#c8101a]/8 p-4 text-xs leading-relaxed text-[#100d0c]">
                <strong className="text-[#c8101a]">Alerta anti-marketing:</strong>{" "}
                {selectedTask.antiMarketingAlert}
              </div>
            </div>

            {/* Matched Real Amazon Models */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                  Equipos Reales en Amazon Ajustados a tu Selección
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openChatWithPrompt(
                      `Busco equipo para ${selectedTask.shortLabel} con distancia ${wd} y presupuesto ${budget}. ¿Qué modelo concreto me recomiendas?`
                    )
                  }
                  className="text-xs font-bold text-[#ece0d8] underline hover:text-[#ff9da2]"
                >
                  Consultar al Asesor IA
                </button>
              </div>

              {recommendations.map((rec, idx) => {
                const hasLiveGuide = rec.articleSlug && publishedSet.has(rec.articleSlug);
                const liveMatch =
                  region === "ES"
                    ? resolveLiveProductMatch({ queryES: rec.queryES }, liveBundle).liveItem
                    : null;
                const showLivePrice = Boolean(
                  region === "ES" && liveMatch?.price_display && !liveMatch.is_out_of_stock
                );
                const liveImg =
                  region === "ES"
                    ? liveMatch?.image_medium_url || liveMatch?.image_large_url || null
                    : null;

                return (
                  <div
                    key={rec.name}
                    className="rounded-3xl border border-white/12 bg-[#1a1514] p-5 transition-colors hover:border-[#c8101a]/60"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {liveImg && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                            <img
                              src={liveImg}
                              alt={rec.name}
                              loading="lazy"
                              className="max-h-11 max-w-11 object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#c8101a] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                              OPCIÓN #{idx + 1}
                            </span>
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                              {rec.equipmentType}
                            </span>
                            {showLivePrice && liveMatch && (
                              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-black text-emerald-300">
                                {liveMatch.price_display}
                                {liveMatch.in_stock ? " · ✓ En stock" : ""}
                              </span>
                            )}
                            {region === "ES" && liveMatch?.is_out_of_stock && (
                              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                                Sin stock en Amazon.es
                              </span>
                            )}
                          </div>
                          <h4 className="mt-2 text-lg font-black text-white sm:text-xl">
                            {rec.name}
                          </h4>
                        </div>
                      </div>
                      <AmazonButton
                        queryES={rec.queryES}
                        queryUS={rec.queryUS}
                        asinES={liveMatch?.asin}
                        directUrlES={region === "ES" ? liveMatch?.detail_page_url : null}
                        compact
                        label="Ver en Amazon"
                      />
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#ece0d8]/80">
                      {rec.whyItFits}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[11px] text-[#ece0d8]/70">
                      <span>
                        Aumento: <strong className="text-white">{rec.realMag}</strong> · WD:{" "}
                        <strong className="text-white">{rec.workingDistance}</strong>
                      </span>
                      {hasLiveGuide && rec.articleSlug && (
                        <Link
                          href={`/${rec.articleSlug}/`}
                          className="font-bold text-[#ff9da2] underline hover:text-white"
                        >
                          Leer análisis completo →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
