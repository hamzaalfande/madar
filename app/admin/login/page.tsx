"use client";

import { FormEvent, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setMessage("إعدادات تسجيل الدخول غير مكتملة.");
      return;
    }

    setBusy(true);
    const supabase = createBrowserClient(url, key);
    const { error } = await supabase.auth.signInWithPassword({
      email: "hamzarakan07@gmail.com",
      password,
    });

    if (error) {
      setMessage("تعذر تسجيل الدخول. تحقق من كلمة المرور وحاول مجددًا.");
    } else {
      window.location.href = "/admin";
    }
    setBusy(false);
  }

  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <Link href="/" className="admin-back">← العودة إلى مَدار</Link>
        <p className="section-overline">MADAR / FOUNDER ACCESS</p>
        <h1>دخول المؤسس</h1>
        <p>هذه الصفحة مخصصة للمؤسس فقط. أدخل كلمة المرور للمتابعة.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-password">كلمة المرور</label>
          <input
            id="admin-password"
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="أدخل كلمة المرور الخاصة"
          />
          <button className="gold-button" disabled={busy}>
            {busy ? "جارٍ التحقق…" : "دخول"}
          </button>
        </form>
        {message && <p className="admin-message" role="status">{message}</p>}
      </div>
    </main>
  );
}
