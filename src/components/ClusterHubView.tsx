import Link from "next/link";
import { SUBTYPE_LABELS, type ArticleCardDTO } from "@/lib/types";
import { ITEMS_PER_HUB_PAGE } from "@/lib/site";

interface ClusterHubViewProps {
  title: string;
  badge?: string;
  description: string;
  articles: ArticleCardDTO[];
  currentPage: number;
  basePath: string;
}

export default function ClusterHubView({
  title,
  badge,
  description,
  articles,
  currentPage,
  basePath,
}: ClusterHubViewProps) {
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * ITEMS_PER_HUB_PAGE;
  const pageItems = articles.slice(start, start + ITEMS_PER_HUB_PAGE);

  const pageHref = (p: number) => (p === 1 ? `${basePath}/` : `${basePath}/?pagina=${p}`);

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap">
        <div className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-7 text-[#ece0d8] sm:p-11">
          {badge && (
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              {badge}
            </span>
          )}
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#ece0d8]/80">
            {description}
          </p>
          <p className="mt-4 font-mono text-xs text-[#ece0d8]/65">
            {articles.length} publicaciones activas · Página {safePage} de {totalPages}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}/`}
              className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
            >
              {item.requiresImage && item.image && (
                <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.title}
                    width={item.imageWidth || 840}
                    height={item.imageHeight || 560}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        item.type === "transactional"
                          ? "bg-[#c8101a]/12 text-[#c8101a]"
                          : "bg-[#0a2a9c]/10 text-[#0a2a9c]"
                      }`}
                    >
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Guía Óptica"}
                    </span>
                    <span className="font-mono text-[11px] text-[#100d0c]/55">
                      {item.readTime}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {item.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#100d0c]/75">
                    {item.metaDescription}
                  </p>
                </div>
                <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                  Abrir análisis →
                </p>
              </div>
            </Link>
          ))}
        </div>

        {totalPages > 1 && (
          <nav
            aria-label="Paginación"
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            {safePage > 1 && (
              <Link
                href={pageHref(safePage - 1)}
                className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-sm font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
              >
                ← Anterior
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === safePage ? "page" : undefined}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-black transition-colors ${
                  p === safePage
                    ? "bg-[#c8101a] text-white"
                    : "border border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                }`}
              >
                {p}
              </Link>
            ))}
            {safePage < totalPages && (
              <Link
                href={pageHref(safePage + 1)}
                className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-sm font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
              >
                Siguiente →
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
