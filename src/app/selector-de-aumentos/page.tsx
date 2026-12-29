import type { Metadata } from "next";
import OpticalMagnifierSelector from "@/components/OpticalMagnifierSelector";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Selector Interactivo de Aumentos, Lupas y Microscopios`,
  description: `Calcula en segundos el nivel de aumento real, dioptrías, distancia de trabajo y tipo de lupa o microscopio digital ideal según el objeto a observar y tu presupuesto en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/selector-de-aumentos/` },
};

export default function SelectorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return <OpticalMagnifierSelector publishedSlugs={publishedSlugs} standalone />;
}
