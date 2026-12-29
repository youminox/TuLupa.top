import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getRelatedPublishedArticles,
  isArticlePublished,
} from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return {
      title: "Artículo no encontrado",
      robots: { index: false, follow: false },
    };
  }

  const published = isArticlePublished(article);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const hasImg = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical: canonicalUrl },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url: canonicalUrl,
      title: article.title,
      description: article.metaDescription,
      publishedTime: article.publishedAt || article.releaseAt,
      modifiedTime: article.updatedAt || article.releaseAt,
      ...(hasImg && article.image
        ? {
            images: [
              {
                url: `${SITE_URL}${article.image}`,
                width: article.imageWidth || 840,
                height: article.imageHeight || 560,
                alt: article.imageAlt || article.title,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const published = isArticlePublished(article);
  const related = getRelatedPublishedArticles(article, 6);

  return <ArticleLayout article={article} related={related} isPublished={published} />;
}
