"use client";

import { FormEvent, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (email.trim().toLowerCase() !== "hamzarakan07@gmail.com") {
      setMessage("هذا البريد غير مخوّل للدخول إلى لوحة مَدار.");
      return;
    }
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) { setMessage("إعدادات تسجيل الدخول غير مكتملة."); return; }
    setBusy(true);
    const supabase = createBrowserClient(url, key);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setMessage(error ? "تعذر إرسال رابط الدخول. تحقق من إعداد البريد في Supabase." : "أرسلنا رابط الدخول إلى بريدك. افتح الرسالة من الجهاز نفسه لإكمال الدخول.");
    setBusy(false);
  }
  return <main className="admin-login"><div className="admin-login-card"><Link href="/" className="admin-back">← العودة إلى مَدار</Link><p className="section-overline">MADAR / FOUNDER ACCESS</p><h1>دخول المؤسس</h1><p>أدخل البريد المعتمد لإرسال رابط دخول آمن لمرة واحدة.</p><form onSubmit={submit}><label htmlFor="admin-email">البريد الإلكتروني</label><input id="admin-email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="البريد المعتمد" /><button className="gold-button" disabled={busy}>{busy ? "جارٍ الإرسال…" : "إرسال رابط الدخول"}</button></form>{message && <p className="admin-message" role="status">{message}</p>}</div></main>;
}
