import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "./server";

export const ADMIN_EMAIL = "hamzarakan07@gmail.com";

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return { supabase: null, response: NextResponse.json({ error: "غير مصرح لك بالوصول." }, { status: 401 }) };
  }
  return { supabase, response: null };
}
