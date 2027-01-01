import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelOpticsScrollFilm from "@/components/home/RavelOpticsScrollFilm";
import RavelOpticsShowcaseSection from "@/components/home/RavelOpticsShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import OpticalMagnifierSelector from "@/components/OpticalMagnifierSelector";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Lupas, Microscopios Digitales y Selector Interactivo de Aumentos`,
  description:
    "Guía especializada en español sobre lupas, microscopios digitales, estereomicroscopios y dispositivos de aumento. Usa nuestro selector de aumentos según objeto, distancia de trabajo y presupuesto y compara modelos reales en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Lupas, Óptica de Precisión y Microscopios Digitales`,
    description:
      "Calcula el nivel de aumento real, dioptrías y distancia de trabajo ideales para tu tarea y consulta comparativas verificadas en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Por qué un microscopio digital USB de 1000x no ofrece realmente 1000 aumentos ópticos?",
    a: "La mayoría de sensores económicos de 2 MP generan entre 20x y 200x ópticos efectivos según la altura y tamaño de pantalla; el resto hasta 1000x o 1600x es ampliación digital interpolada. Lo que importa al comprar es la resolución real del sensor, la calidad de la lente y la distancia de trabajo libre.",
  },
  {
    q: "¿Cuántas dioptrías o aumentos necesito para leer letra pequeña o baja visión?",
    a: "Para lectura cotidiana y presbicia moderada funcionan mejor las lupas de 3 a 5 dioptrías (1.75x a 2.25x) o 3x de página completa con LED difuso. Si requieres más de 6x por degeneración macular (DMAE), una lupa electrónica portátil LCD con alto contraste evita perder campo de visión.",
  },
  {
    q: "¿Qué distancia de trabajo necesito para microsoldadura electrónica SMD?",
    a: "Para trabajar cómodo con cautín, pinzas y tobera de aire caliente sin chocar con el objetivo ni quemar la óptica necesitas al menos 100 a 165 mm de distancia libre entre la lente y la placa PCB. Eso se consigue con columnas altas de 25 cm, brazos Boom o una lente auxiliar Barlow 0.5x.",
  },
  {
    q: "¿Qué significa que una lupa de joyero sea Triplet acromática y aplanática?",
    a: "Una lente Triplet une tres vidrios ópticos distintos pegados entre sí para corregir simultáneamente la aberración cromática (bordes azules/amarillos) y la curvatura de campo, ofreciendo una imagen completamente plana y fiel de borde a borde. El estándar gemológico mundial es 10x Triplet de 21 mm.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Optical Film (700svh) + Fixed Rotating Lens Rail */}
      <RavelOpticsScrollFilm />

      {/* 2. Ravel-Style 2-Row Optical Showcase + Self-Drawing Continuous Crimson Focal Thread */}
      <RavelOpticsShowcaseSection />

      {/* 3. Interactive Optical Magnifier Selector + Diopters Converter */}
      <OpticalMagnifierSelector publishedSlugs={publishedSlugs} />

      {/* 3b. Live Amazon ES Flagship Showcase */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de los modelos más valorados de TOMLOV, Andonstar, BelOMO, Eschenbach,
                  Donegan OptiVISOR, Neatfi, Swift, Carson y Plugable en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                          {item.transactionalSubtype
                            ? SUBTYPE_LABELS[item.transactionalSubtype]
                            : "Ranking"}
                        </span>
                        <span className="font-mono text-[11px] text-[#100d0c]/55">
                          {item.readTime}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                      Ver comparativa →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Optical Clusters Explorer */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
              Arquitectura Temática · 8 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-3 text-4xl sm:text-6xl">
              Explora por tipo de equipo.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                data-reveal=""
                className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
              >
                <div>
                  <span
                    className="inline-flex rounded-full px-3 py-0.5 font-mono text-[10px] font-bold uppercase text-white"
                    style={{ backgroundColor: cluster.accent }}
                  >
                    {cluster.badge}
                  </span>
                  <h3 className="mt-3 text-xl font-black leading-tight text-[#100d0c] group-hover:text-[#c8101a]">
                    {cluster.shortName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/75">
                    {cluster.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#100d0c]/10 pt-3 font-mono text-xs">
                  <span className="font-bold text-[#100d0c]/60">
                    {countByCluster.get(cluster.id) || 0} guías activas
                  </span>
                  <span className="font-black text-[#c8101a]">Entrar →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Trend Guides (Clean Typographic Cards - Zero Images) */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  Óptica Práctica, Resolución e Iluminación
                </span>
                <h2 className="ravel-h mt-3 text-4xl sm:text-6xl">
                  Guías técnicas imprescindibles.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Explorar todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c]/50 hover:shadow-lg"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-[#0a2a9c]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      Guía Óptica · {info.readTime}
                    </span>
                    <h3 className="mt-3 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#0a2a9c]">
                      {info.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#100d0c]/75">
                      {info.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#0a2a9c]">
                    Leer guía técnica →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Methodology + Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Metodología Independiente
            </span>
            <h2 className="ravel-h text-4xl sm:text-5xl">
              Criterio óptico real, cero marketing inflado.
            </h2>
            <p className="text-base leading-relaxed text-[#100d0c]/82">
              En <strong>{SITE_DOMAIN}</strong> contrastamos cada lupa, visera y microscopio digital
              midiendo los factores que de verdad deciden tu compra: aumento óptico útil frente a
              interpolación digital, distancia de trabajo (WD) real para herramientas, calidad del
              cristal óptico (Triplet, acromático, PXM) e iluminación sin parpadeo ni reflejos.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/sobre-nosotros/" className="btn text-base">
                Cómo evaluamos
              </Link>
              <Link href="/carlos-eden-lingan-borja/" className="more">
                Conocer al fundador
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5 open:border-[#c8101a]/50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-black text-[#100d0c]">
                  <span>{faq.q}</span>
                  <span className="text-xl text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-[#100d0c]/10 pt-3 text-sm leading-relaxed text-[#100d0c]/82">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
