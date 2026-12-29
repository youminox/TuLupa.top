"use client";

import AmazonButton from "@/components/AmazonButton";
import type { ArticleProduct } from "@/lib/types";

export default function AmazonProductCard({
  product,
  index,
}: {
  product: ArticleProduct;
  index: number;
}) {
  return (
    <div
      data-reveal=""
      className="rounded-[1.75rem] border border-[#100d0c]/14 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#100d0c]/10 pb-5">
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
            {product.priceRange && (
              <span className="rounded-full bg-[#0a2a9c]/10 px-3 py-0.5 font-mono text-[11px] font-bold text-[#0a2a9c]">
                {product.priceRange}
              </span>
            )}
          </div>
          <h3 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {product.name}
          </h3>
          <p className="text-sm font-bold text-[#7a4a00]">Ideal para: {product.bestFor}</p>
        </div>

        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
        />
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
          Disponibilidad verificada en Amazon España (EUR) y Amazon USA/Latam (USD)
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
          compact
          label="Consultar oferta actual"
        />
      </div>
    </div>
  );
}
