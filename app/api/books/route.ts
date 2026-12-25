import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

const fields = "id,title,author,category,description,file_path,file_url,status,published_at,created_at";

export async function GET() {
  const supabase = publicClient();
  if (!supabase) return NextResponse.json({ books: [], configured: false });
  const { data, error } = await supabase.from("books").select(fields).eq("status", "published").order("published_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "تعذر تحميل الكتب." }, { status: 503 });
  return NextResponse.json({ books: data ?? [], configured: true }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}

function readBook(body: Record<string, unknown>) {
  return {
    title: typeof body.title === "string" ? body.title.trim() : "",
    author: typeof body.author === "string" ? body.author.trim() : "",
    category: typeof body.category === "string" ? body.category.trim() : "",
    description: typeof body.description === "string" ? body.description.trim() : "",
    file_path: typeof body.file_path === "string" ? body.file_path.trim() : "",
    file_url: typeof body.file_url === "string" ? body.file_url.trim() : "",
    status: body.status === "published" ? "published" : "draft",
  };
}

function valid(book: ReturnType<typeof readBook>) {
  return book.title.length >= 2 && book.title.length <= 180 &&
    book.author.length <= 120 && book.category.length >= 2 && book.category.length <= 80 &&
    book.description.length >= 10 && book.description.length <= 12000 &&
    book.file_path.length > 0 && book.file_path.length <= 500 &&
    book.file_url.startsWith("http");
}

export async function POST(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 }); }
  const book = readBook(body);
  if (!valid(book)) return NextResponse.json({ error: "أكمل عنوان الكتاب وبياناته وشرحه وارفع ملف PDF." }, { status: 400 });
  const { data, error } = await supabase.from("books").insert({ ...book, published_at: book.status === "published" ? new Date().toISOString() : null }).select("id").single();
  if (error) return NextResponse.json({ error: "تعذر حفظ الكتاب. تحقق من إعداد قاعدة البيانات." }, { status: 503 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id : "";
  const book = readBook(body);
  if (!id || !valid(book)) return NextResponse.json({ error: "تحقق من بيانات الكتاب وملف PDF." }, { status: 400 });
  const { error } = await supabase.from("books").update({ ...book, published_at: book.status === "published" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر تحديث الكتاب." }, { status: 503 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "معرّف الكتاب مطلوب." }, { status: 400 });
  const { data } = await supabase.from("books").select("file_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("books").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حذف الكتاب." }, { status: 503 });
  if (data?.file_path) await supabase.storage.from("madar-books").remove([data.file_path]);
  return NextResponse.json({ ok: true });
}
