import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "node:crypto";

export const dynamic = "force-dynamic";
const COOKIE = "madar_admin";

function isAdmin(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  const secret = process.env.MADAR_SESSION_SECRET;
  if (!token || !secret) return false;
  const [expires, supplied] = token.split(".");
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = createHmac("sha256", secret).update(`${expires}:madar-admin`).digest("hex");
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function database() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  const supabase = database();
  if (!supabase) return NextResponse.json({ error: "إعداد مفتاح Supabase الإداري غير مكتمل." }, { status: 503 });
  const { data, error } = await supabase.from("reader_submissions")
    .select("id,name,type,content,reply,status,created_at")
    .order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "تعذر تحميل المشاركات." }, { status: 503 });
  return NextResponse.json({ submissions: data ?? [] });
}

export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  const supabase = database();
  if (!supabase) return NextResponse.json({ error: "إعداد مفتاح Supabase الإداري غير مكتمل." }, { status: 503 });
  let body: { id?: string; status?: string; reply?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status;
  if (!id || (status !== "pending" && status !== "published" && status !== "rejected")) {
    return NextResponse.json({ error: "بيانات المشاركة غير مكتملة." }, { status: 400 });
  }
  const update: { status: string; reply?: string | null } = { status };
  if (typeof body.reply === "string") {
    if (body.reply.length > 4000) return NextResponse.json({ error: "الرد أطول من الحد المسموح." }, { status: 400 });
    update.reply = body.reply.trim() || null;
  }
  const { data, error } = await supabase.from("reader_submissions").update(update).eq("id", id)
    .select("id,name,type,content,reply,status,created_at").single();
  if (error) return NextResponse.json({ error: "تعذر تحديث المشاركة." }, { status: 503 });
  return NextResponse.json({ submission: data });
}
