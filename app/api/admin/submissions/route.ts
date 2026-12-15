import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const { data, error } = await supabase.from("reader_submissions").select("id,name,type,content,reply,status,created_at").order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: "تعذر تحميل المشاركات." }, { status: 503 });
  return NextResponse.json({ submissions: data ?? [] });
}

export async function PATCH(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status;
  const reply = typeof body.reply === "string" ? body.reply.trim() : "";
  if (!id || !["pending", "published", "rejected"].includes(String(status)) || reply.length > 4000) {
    return NextResponse.json({ error: "تحقق من حالة المشاركة والرد." }, { status: 400 });
  }
  const { error } = await supabase.from("reader_submissions").update({ status, reply: reply || null }).eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حفظ التعديل. تأكد من تشغيل تحديث قاعدة البيانات." }, { status: 503 });
  return NextResponse.json({ ok: true });
}
