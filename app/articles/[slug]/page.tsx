import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) notFound();
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await supabase.from("articles").select("title,excerpt,category,content,published_at").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) notFound();
  return <main className="article-page"><Link href="/" className="admin-back">← العودة إلى مَدار</Link><article><p className="section-overline">MADAR / ESSAYS & THOUGHTS</p><span className="article-category-label">{data.category}</span><h1>{data.title}</h1>{data.excerpt && <p className="article-page-excerpt">{data.excerpt}</p>}<div className="article-page-body">{data.content.split(/\n{2,}/).map((paragraph: string, index: number)=><p key={index}>{paragraph}</p>)}</div>{data.published_at && <time>{new Date(data.published_at).toLocaleDateString("ar-JO")}</time>}</article></main>;
}
