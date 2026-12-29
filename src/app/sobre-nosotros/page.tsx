import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Descubre cómo investigamos, comparamos y evaluamos lupas, microscopios digitales y dispositivos de aumento en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function AboutPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Cómo investigamos y evaluamos los equipos ópticos en {SITE_DOMAIN}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/82">
            Publicación especializada propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), orientada a ofrecer guías claras sobre óptica aplicada,
            aumentos reales, distancia de trabajo y compra informada en Amazon.
          </p>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-10">
          <h2 className="text-2xl font-black text-[#100d0c]">
            Los 5 criterios técnicos que exigimos en cada análisis
          </h2>
          <ol className="space-y-4 text-[16px] leading-relaxed text-[#100d0c]/85">
            <li>
              <strong>1. Aumento óptico útil frente a marketing digital:</strong> separamos el
              aumento real de la óptica (lentes Triplet, objetivos acromáticos DIN, dioptrías de
              vidrio) del zoom digital interpolado que solo amplía píxeles sin añadir detalle.
            </li>
            <li>
              <strong>2. Distancia de trabajo efectiva (WD):</strong> medimos si el equipo deja
              espacio físico suficiente para manipular cautín, pinzas, pinceles o monedas completas
              sin colisionar con la lente ni sufrir vibraciones.
            </li>
            <li>
              <strong>3. Calidad de lente y corrección óptica:</strong> diferenciamos cristal
              óptico acromático/aplanático, cristal prismático, polímeros asféricos PXM endurecidos
              y acrílicos económicos susceptibles a arañazos y aberración cromática.
            </li>
            <li>
              <strong>4. Iluminación sin fatiga ni reflejos:</strong> evaluamos índice de
              reproducción cromática (CRI), ausencia de parpadeo, control de intensidad, temperatura
              de color (3000K–6500K), luz UV 365 nm real y filtros polarizadores.
            </li>
            <li>
              <strong>5. Disponibilidad real y relación calidad-precio:</strong> analizamos
              exclusivamente modelos reales y verificables en Amazon España y Amazon USA/Latam,
              indicando con honestidad tanto los puntos fuertes como las limitaciones de cada equipo.
            </li>
          </ol>

          <p className="border-t border-[#100d0c]/10 pt-5 text-sm text-[#100d0c]/75">
            ¿Dudas, correcciones técnicas o sugerencias? Escribe directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
