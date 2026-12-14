import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "node:crypto";

export const dynamic = "force-dynamic";
function isAdmin(request: NextRequest) {
  const token = request.cookies.get("madar_admin")?.value;
  const secret = process.env.MADAR_SESSION_SECRET;
  if (!token || !secret) return false;
  const [expires, supplied] = token.split(".");
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = createHmac("sha256", secret).update(`${expires}:madar-admin`).digest("hex");
  const a = Buffer.from(supplied); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
function db() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  const supabase = db(); if (!supabase) return NextResponse.json({ error: "مفتاح Supabase الإداري غير مضبوط." }, { status: 503 });
  const { data, error } = await supabase.from("madar_content").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "تعذر تحميل المحتوى." }, { status: 503 });
  return NextResponse.json({ content: data ?? [] });
}
export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  const supabase = db(); if (!supabase) return NextResponse.json({ error: "مفتاح Supabase الإداري غير مضبوط." }, { status: 503 });
  let body: { section?: string; title?: string; summary?: string; body?: string; status?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 }); }
  const section = body.section;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const contentBody = typeof body.body === "string" ? body.body.trim() : "";
  const status = body.status === "published" ? "published" : "draft";
  if (!["article", "book", "discovery"].includes(section || "") || title.length < 2 || title.length > 160 || summary.length > 500 || contentBody.length > 20000) {
    return NextResponse.json({ error: "تحقق من نوع المحتوى والعنوان والأطوال المسموحة." }, { status: 400 });
  }
  const { data, error } = await supabase.from("madar_content").insert({ section, title, summary, body: contentBody, status })
    .select("*").single();
  if (error) return NextResponse.json({ error: "تعذر حفظ المحتوى." }, { status: 503 });
  return NextResponse.json({ item: data }, { status: 201 });
}
export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  const supabase = db(); if (!supabase) return NextResponse.json({ error: "مفتاح Supabase الإداري غير مضبوط." }, { status: 503 });
  let body: { id?: string; status?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 }); }
  if (!body.id || !["draft", "published"].includes(body.status || "")) return NextResponse.json({ error: "بيانات غير مكتملة." }, { status: 400 });
  const { data, error } = await supabase.from("madar_content").update({ status: body.status }).eq("id", body.id).select("*").single();
  if (error) return NextResponse.json({ error: "تعذر تحديث المحتوى." }, { status: 503 });
  return NextResponse.json({ item: data });
}
