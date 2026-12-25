import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "اختر ملف PDF أولاً." }, { status: 400 });
  if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "يسمح برفع ملفات PDF فقط." }, { status: 400 });
  }
  if (file.size < 1 || file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "حجم الملف يجب ألا يتجاوز 50 ميغابايت." }, { status: 400 });
  const path = `${new Date().getUTCFullYear()}/${randomUUID()}.pdf`;
  const { error } = await supabase.storage.from("madar-books").upload(path, new Uint8Array(await file.arrayBuffer()), {
    contentType: "application/pdf",
    cacheControl: "3600",
    upsert: false,
  });
  if (error) return NextResponse.json({ error: "تعذر رفع الملف. تحقق من إعداد مساحة تخزين الكتب في Supabase." }, { status: 503 });
  const { data } = supabase.storage.from("madar-books").getPublicUrl(path);
  return NextResponse.json({ file_path: path, file_url: data.publicUrl }, { status: 201 });
}
