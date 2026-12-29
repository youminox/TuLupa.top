import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio — ${SITE_DOMAIN}`,
  description: `Índice HTML completo de todas las páginas, categorías y artículos activos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function HtmlSitemapPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Índice Rastreador HTML
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Mapa del Sitio de {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#ece0d8]/80">
            Acceso directo a la portada, selector interactivo de aumentos, páginas institucionales,
            los 8 hubs temáticos y las {published.length} publicaciones activas actualmente.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales y Legales</h2>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#100d0c]/85">
              <li><Link href="/" className="hover:text-[#c8101a]">Inicio — {SITE_DOMAIN}</Link></li>
              <li><Link href="/selector-de-aumentos/" className="hover:text-[#c8101a]">Selector Interactivo de Aumentos y Equipos</Link></li>
              <li><Link href="/guias/" className="hover:text-[#c8101a]">Todas las Guías y Comparativas</Link></li>
              <li><Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a]">Propietario Legal — CARLOS EDEN LINGAN BORJA</Link></li>
              <li><Link href="/sobre-nosotros/" className="hover:text-[#c8101a]">Sobre Nosotros y Metodología Editorial</Link></li>
              <li><Link href="/aviso-de-afiliados/" className="hover:text-[#c8101a]">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#c8101a]">Política de Privacidad</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a]">Términos y Condiciones</Link></li>
              <li><Link href="/contacto/" className="hover:text-[#c8101a]">Aviso Legal y Contacto</Link></li>
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Categorías y Hubs Temáticos</h2>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#100d0c]/85">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((c) => {
            const items = published.filter((a) => a.cluster === c.id);
            if (items.length === 0) return null;
            return (
              <div
                key={c.id}
                className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#100d0c]/10 pb-3">
                  <h2 className="text-xl font-black text-[#100d0c]">
                    <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                      {c.name}
                    </Link>
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#100d0c]/60">
                    {items.length} artículos activos
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {items.map((art) => (
                    <li key={art.slug} className="text-sm">
                      <Link
                        href={`/${art.slug}/`}
                        className="font-bold text-[#100d0c]/85 hover:text-[#c8101a]"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
