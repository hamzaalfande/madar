import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function validVisitorId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

async function readTotal(client: NonNullable<ReturnType<typeof database>>) {
  const { data, error } = await client.from("madar_visitor_totals").select("total_visitors").single();
  if (error || !data) throw new Error("Visitor total unavailable");
  return Number(data.total_visitors);
}

export async function GET() {
  const client = database();
  if (!client) return NextResponse.json({ error: "عداد الزوار غير متاح." }, { status: 503 });
  try {
    const totalVisitors = await readTotal(client);
    return NextResponse.json({ totalVisitors }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return NextResponse.json({ error: "تعذر قراءة عداد الزوار." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const client = database();
  if (!client) return NextResponse.json({ error: "عداد الزوار غير متاح." }, { status: 503 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }
  const visitorId = body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>).visitorId
    : null;
  if (!validVisitorId(visitorId)) {
    return NextResponse.json({ error: "معرّف الزيارة غير صالح." }, { status: 400 });
  }

  const { error } = await client.from("madar_visitors").insert({ visitor_id: visitorId });
  if (error && error.code !== "23505") {
    return NextResponse.json({ error: "تعذر تسجيل الزيارة." }, { status: 503 });
  }

  try {
    const totalVisitors = await readTotal(client);
    return NextResponse.json({ totalVisitors }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return NextResponse.json({ error: "تعذر قراءة عداد الزوار." }, { status: 503 });
  }
}
