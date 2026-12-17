import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase, response } = await requireAdmin();
  if (response || !supabase) return response!;
  const { data, error } = await supabase.from("madar_visitor_totals").select("total_visitors").single();
  if (error || !data) return NextResponse.json({ error: "تعذر تحميل إحصائية الزوار." }, { status: 503 });
  return NextResponse.json(
    { totalVisitors: Number(data.total_visitors) },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
