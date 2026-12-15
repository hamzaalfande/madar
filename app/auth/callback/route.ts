import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  if (code) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user?.email?.toLowerCase() === ADMIN_EMAIL) {
      return NextResponse.redirect(new URL("/admin", requestUrl.origin));
    }
    await supabase.auth.signOut();
  }
  return NextResponse.redirect(new URL("/admin/login?error=access", requestUrl.origin));
}
