import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  published_at: string | null;
};

async function getPublishedArticles(): Promise<Article[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await supabase
      .from("articles")
      .select("id,title,slug,excerpt,category,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(30);
    return error ? [] : (data ?? []);
  } catch {
    return [];
  }
}

export default async function Home() {
  const articles = await getPublishedArticles();
  const publishedLinks = articles.length ? (
    <div className="published-articles-grid">
      {articles.map((article) => (
        <article className="article-feature published-article-card" key={article.id}>
          <div className="article-meta">
            <span>{article.category || "مقال فكري"}</span>
            <span>{article.published_at ? new Date(article.published_at).toLocaleDateString("ar-JO") : "مَدار"}</span>
          </div>
          <h3>{article.title}</h3>
          <p>{article.excerpt}</p>
          <Link href={`/articles/${encodeURIComponent(article.slug)}`} className="gold-button">اقرأ المقال <span>←</span></Link>
        </article>
      ))}
    </div>
  ) : <p className="article-browse-hint">ستظهر الموضوعات هنا تلقائياً بعد نشر المقالات من لوحة المؤسس.</p>;
  return <HomeClient publishedLinks={publishedLinks} />;
}
