import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const { data, error } = await supabase.from("books").select("id,title,author,category,description,file_path,file_url,status,published_at,created_at").order("created_at", { ascending: false }).limit(300);
  if (error) return NextResponse.json({ error: "تعذر تحميل الكتب. شغّل ترحيل قاعدة البيانات أولاً." }, { status: 503 });
  return NextResponse.json({ books: data ?? [] });
}
