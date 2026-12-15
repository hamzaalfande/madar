import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

export async function GET() {
  const supabase = publicClient();
  if (!supabase) return NextResponse.json({ articles: [], configured: false });
  const { data, error } = await supabase.from("articles").select("id,title,slug,excerpt,category,content,status,published_at,created_at").eq("status", "published").order("published_at", { ascending: false }).limit(30);
  if (error) return NextResponse.json({ error: "تعذر تحميل المقالات." }, { status: 503 });
  return NextResponse.json({ articles: data ?? [], configured: true });
}

export async function POST(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 }); }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const status = body.status === "published" ? "published" : "draft";
  if (title.length < 3 || title.length > 180 || !/^[a-z0-9-]{2,180}$/.test(slug) || excerpt.length > 500 || category.length < 2 || category.length > 60 || content.length < 1 || content.length > 30000) {
    return NextResponse.json({ error: "تحقق من العنوان والرابط والملخص ومحتوى المقال." }, { status: 400 });
  }
  const { data, error } = await supabase.from("articles").insert({ title, slug, excerpt, category, content, status, published_at: status === "published" ? new Date().toISOString() : null }).select("id").single();
  if (error) return NextResponse.json({ error: "تعذر حفظ المقال. قد يكون الرابط مستخدماً من قبل." }, { status: 503 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const status = body.status === "published" ? "published" : "draft";
  if (!id || title.length < 3 || title.length > 180 || !/^[a-z0-9-]{2,180}$/.test(slug) || excerpt.length > 500 || category.length < 2 || category.length > 60 || content.length < 1 || content.length > 30000) return NextResponse.json({ error: "تحقق من بيانات المقال." }, { status: 400 });
  const { error } = await supabase.from("articles").update({ title, slug, excerpt, category, content, status, published_at: status === "published" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر تحديث المقال. تحقق من عدم تكرار الرابط." }, { status: 503 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "معرّف المقال مطلوب." }, { status: 400 });
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حذف المقال." }, { status: 503 });
  return NextResponse.json({ ok: true });
}
