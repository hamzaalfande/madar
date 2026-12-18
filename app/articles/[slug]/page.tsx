import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const siteUrl = "https://madar-3xmo.vercel.app";

async function getArticle(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await supabase
    .from("articles")
    .select("title,excerpt,category,content,published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "المقال غير موجود", robots: { index: false, follow: false } };

  const description = (article.excerpt || article.content || "مقال فكري من منصة مَدار").slice(0, 160);
  const canonical = `/articles/${encodeURIComponent(slug)}`;
  return {
    title: article.title,
    description,
    keywords: [article.title, article.category, "مقال فكري", "مَدار", "الفكر والحوار", "الفلسفة"],
    alternates: { canonical },
    openGraph: {
      type: "article",
      locale: "ar_JO",
      siteName: "مَدار",
      title: article.title,
      description,
      url: `${siteUrl}${canonical}`,
      publishedTime: article.published_at || undefined,
    },
    robots: { index: true, follow: true },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) notFound();

  const description = (data.excerpt || data.content || "مقال فكري من منصة مَدار").slice(0, 160);
  const canonical = `${siteUrl}/articles/${encodeURIComponent(slug)}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: data.title,
    description,
    articleSection: data.category,
    datePublished: data.published_at || undefined,
    inLanguage: "ar",
    mainEntityOfPage: canonical,
    publisher: { "@type": "Organization", name: "مَدار", url: siteUrl },
  };

  return (
    <main className="article-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <Link href="/" className="admin-back">← العودة إلى مَدار</Link>
      <article>
        <p className="section-overline">MADAR / ESSAYS & THOUGHTS</p>
        <span className="article-category-label">{data.category}</span>
        <h1>{data.title}</h1>
        {data.excerpt && <p className="article-page-excerpt">{data.excerpt}</p>}
        <div className="article-page-body">{data.content.split(/\n{2,}/).map((paragraph: string, index: number) => <p key={index}>{paragraph}</p>)}</div>
        {data.published_at && <time dateTime={data.published_at}>{new Date(data.published_at).toLocaleDateString("ar-JO")}</time>}
      </article>
    </main>
  );
}
