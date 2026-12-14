import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const COOKIE = "madar_admin";
const EIGHT_HOURS = 60 * 60 * 8;

function signature(expires: string) {
  const secret = process.env.MADAR_SESSION_SECRET;
  if (!secret) throw new Error("MADAR_SESSION_SECRET is not configured");
  return createHmac("sha256", secret).update(`${expires}:madar-admin`).digest("hex");
}

function validSession(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  if (!token) return false;
  const [expires, supplied] = token.split(".");
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  try {
    const expected = signature(expires);
    const a = Buffer.from(supplied);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: validSession(request) });
}

export async function POST(request: NextRequest) {
  const password = process.env.MADAR_ADMIN_PASSWORD;
  if (!password || !process.env.MADAR_SESSION_SECRET) {
    return NextResponse.json({ error: "إعداد دخول الإدارة غير مكتمل في إعدادات الاستضافة." }, { status: 503 });
  }
  let body: { password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 }); }
  const supplied = typeof body.password === "string" ? body.password : "";
  const a = Buffer.from(supplied);
  const b = Buffer.from(password);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "كلمة المرور غير صحيحة." }, { status: 401 });
  }
  const expires = String(Math.floor(Date.now() / 1000) + EIGHT_HOURS);
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(COOKIE, `${expires}.${signature(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: EIGHT_HOURS,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
