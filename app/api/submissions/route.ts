import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function getDatabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function GET() {
  const supabase = getDatabase();
  if (!supabase) return NextResponse.json({ submissions: [], configured: false });
  const { data, error } = await supabase
    .from("reader_submissions")
    .select("id,name,type,content,reply,created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) return NextResponse.json({ error: "تعذر تحميل المشاركات المنشورة." }, { status: 503 });
  return NextResponse.json({ submissions: data ?? [], configured: true });
}

export async function POST(request: NextRequest) {
  const supabase = getDatabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مربوطة بعد. يلزم إعداد متغيرات Supabase وتشغيل ملف إعداد قاعدة البيانات." }, { status: 503 });
  }
  let body: { name?: string; type?: string; content?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "صيغة الطلب غير صالحة." }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const allowed = ["comment", "question", "idea", "objection"];
  const type = typeof body.type === "string" && allowed.includes(body.type) ? body.type : "question";
  if (name.length < 2 || name.length > 60 || content.length < 8 || content.length > 4000) {
    return NextResponse.json({ error: "تحقق من الاسم وطول المشاركة قبل الإرسال." }, { status: 400 });
  }
  const { error } = await supabase.from("reader_submissions").insert({ name, type, content, status: "pending" });
  if (error) return NextResponse.json({ error: "لم نتمكن من حفظ المشاركة. حاول لاحقاً." }, { status: 503 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
