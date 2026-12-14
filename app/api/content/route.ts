import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ content: [], configured: false });
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.from("madar_content")
    .select("id,section,title,summary,body,created_at")
    .eq("status", "published").order("created_at", { ascending: false }).limit(50);
  if (error) return NextResponse.json({ error: "تعذر تحميل محتوى مَدار." }, { status: 503 });
  return NextResponse.json({ content: data ?? [], configured: true });
}
