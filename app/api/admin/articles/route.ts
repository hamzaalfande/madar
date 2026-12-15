import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export async function GET() {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const { data, error } = await supabase.from("articles").select("id,title,slug,excerpt,category,content,status,published_at,created_at").order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: "تعذر تحميل المقالات؛ تحقق من تشغيل ملف ترحيل قاعدة البيانات." }, { status: 503 });
  return NextResponse.json({ articles: data ?? [] });
}
