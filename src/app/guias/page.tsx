import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Lupas y Microscopios`,
  description: `Explora el archivo activo de análisis, comparativas en Amazon y guías técnicas sobre óptica, lupas y microscopios digitales en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function AllGuidesPage({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string }>;
}) {
  const sp = await searchParams;
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });
  const page = Math.max(1, Number.parseInt(sp.pagina || "1", 10) || 1);

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas"
      badge="Archivo Editorial Activo"
      description="Comparativas comerciales verificadas en Amazon España y USA/Latam junto con guías prácticas sobre aumento real, dioptrías, distancia de trabajo e iluminación óptica."
      articles={articles}
      currentPage={page}
      basePath="/guias"
    />
  );
}
