import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://madar-3xmo.vercel.app";
  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return entries;

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await supabase
    .from("articles")
    .select("slug,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(500);

  for (const article of data ?? []) {
    if (!article.slug) continue;
    entries.push({
      url: `${baseUrl}/articles/${encodeURIComponent(article.slug)}`,
      lastModified: article.published_at ? new Date(article.published_at) : undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  return entries;
}
