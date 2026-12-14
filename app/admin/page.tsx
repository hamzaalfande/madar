"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type ContentItem = { id: string; section: "article" | "book" | "discovery"; title: string; summary: string; body: string; status: "draft" | "published" };\n\ntype Submission = {
  id: string;
  name: string;
  type: string;
  content: string;
  reply: string | null;
  status: "pending" | "published" | "rejected";
  created_at: string;
};

const labels: Record<string, string> = { comment: "تعليق", question: "سؤال", idea: "فكرة أو رأي", objection: "اعتراض أو مناقشة" };

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<Submission[]>([]);\n  const [contentItems, setContentItems] = useState<ContentItem[]>([]);\n  const [contentSection, setContentSection] = useState<ContentItem["section"]>("article");\n  const [contentTitle, setContentTitle] = useState("");\n  const [contentSummary, setContentSummary] = useState("");\n  const [contentBody, setContentBody] = useState("");
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/submissions", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "تعذر تحميل المشاركات.");
    setItems(data.submissions || []);
    setReplies(Object.fromEntries((data.submissions || []).map((item: Submission) => [item.id, item.reply || ""])));\n    const contentResponse = await fetch("/api/admin/content", { cache: "no-store" });\n    const contentData = await contentResponse.json();\n    if (!contentResponse.ok) throw new Error(contentData.error || "تعذر تحميل محتوى المكتبة والمقالات.");\n    setContentItems(contentData.content || []);
  }, []);

  useEffect(() => {
    fetch("/api/admin/session").then(r => r.json()).then(async d => {
      if (d.authenticated) { setAuthenticated(true); await load(); }
    }).catch(() => {}).finally(() => setChecking(false));
  }, [load]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(""); setBusy("login");
    try {
      const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تسجيل الدخول.");
      setAuthenticated(true); setPassword(""); await load();
    } catch (error) { setNotice(error instanceof Error ? error.message : "حدث خطأ."); }
    finally { setBusy(""); }
  }

  async function update(item: Submission, status: Submission["status"]) {
    setNotice(""); setBusy(item.id);
    try {
      const response = await fetch("/api/admin/submissions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, status, reply: replies[item.id] || "" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ التعديل.");
      setItems(current => current.map(row => row.id === item.id ? data.submission : row));
      setNotice(status === "published" ? "نُشرت المشاركة بنجاح." : status === "rejected" ? "تم استبعاد المشاركة." : "تم حفظ التعديل.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "حدث خطأ."); }
    finally { setBusy(""); }
  }

  async function addContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(""); setBusy("content");
    try {
      const response = await fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ section: contentSection, title: contentTitle, summary: contentSummary, body: contentBody, status: "draft" }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "تعذر حفظ المحتوى.");
      setContentItems(current => [data.item, ...current]); setContentTitle(""); setContentSummary(""); setContentBody("");
      setNotice("حُفظ المحتوى كمسودة. يمكنك نشره بعد مراجعته.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "حدث خطأ."); }
    finally { setBusy(""); }
  }

  async function toggleContent(item: ContentItem) {
    setBusy(item.id); setNotice("");
    try {
      const status = item.status === "published" ? "draft" : "published";
      const response = await fetch("/api/admin/content", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, status }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "تعذر تحديث المحتوى.");
      setContentItems(current => current.map(row => row.id === item.id ? data.item : row));
      setNotice(status === "published" ? "نُشر المحتوى وأصبح متاحاً للزوار." : "أعيد المحتوى إلى المسودات.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "حدث خطأ."); }
    finally { setBusy(""); }
  }

  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false); setItems([]); setNotice("تم تسجيل الخروج.");
  }

  if (checking) return <main className="admin-shell"><p>جارٍ التحقق من الجلسة…</p></main>;

  return <main className="admin-shell" dir="rtl">
    <header className="admin-header"><a href="/" className="admin-brand">مَدار<span>.</span></a><span>لوحة إدارة المنصة</span>{authenticated && <button onClick={signOut} className="admin-quiet">تسجيل الخروج</button>}</header>
    {!authenticated ? <form className="admin-login" onSubmit={signIn}>
      <p className="admin-kicker">MADAR / PRIVATE AREA</p><h1>مرحباً بعودتك.</h1><p>هذه المساحة مخصصة لإدارة مشاركات القراء ومراجعتها قبل النشر.</p>
      <label htmlFor="admin-password">كلمة مرور الإدارة</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
      <button disabled={busy === "login"}>{busy === "login" ? "جارٍ الدخول…" : "دخول لوحة الإدارة"}</button>
      {notice && <p className="admin-notice">{notice}</p>}
    </form> : <section className="admin-content">
      <div className="admin-title"><div><p className="admin-kicker">READERS' VOICES</p><h1>مشاركات القراء</h1><p>راجع المساهمات، انشر المناسب منها، وأضف ردّك ليظهر مع المشاركة.</p></div><button className="admin-quiet" onClick={() => load()}>تحديث القائمة ↻</button></div>
      <section className="admin-content-manager">
        <p className="admin-kicker">PUBLISHING DESK</p><h2>إدارة المكتبة والمقالات والاكتشافات</h2>
        <p className="admin-manager-note">أضف مادة جديدة واحفظها كمسودة، ثم انشرها لتظهر للزوار. استخدم المكتبة للكتب والمشاريع، والمقالات للنصوص الفكرية، والاكتشافات للمواد التي تريد إبرازها.</p>
        <form className="admin-content-form" onSubmit={addContent}>
          <label htmlFor="content-section">المساحة</label><select id="content-section" value={contentSection} onChange={e => setContentSection(e.target.value as ContentItem["section"])}><option value="article">مقالة فكرية</option><option value="book">كتاب أو مشروع في المكتبة</option><option value="discovery">اكتشاف / مادة مقترحة</option></select>
          <label htmlFor="content-title">العنوان</label><input id="content-title" value={contentTitle} onChange={e => setContentTitle(e.target.value)} required minLength={2} maxLength={160} placeholder="عنوان المادة" />
          <label htmlFor="content-summary">نبذة قصيرة</label><textarea id="content-summary" rows={2} value={contentSummary} onChange={e => setContentSummary(e.target.value)} maxLength={500} placeholder="وصف موجز يظهر في صفحة مَدار" />
          <label htmlFor="content-body">النص أو التفاصيل</label><textarea id="content-body" rows={5} value={contentBody} onChange={e => setContentBody(e.target.value)} maxLength={20000} placeholder="أضف نص المقالة أو تفاصيل الكتاب أو الاكتشاف…" />
          <button disabled={busy === "content"}>{busy === "content" ? "جارٍ الحفظ…" : "حفظ كمسودة"}</button>
        </form>
        <div className="admin-content-list">{contentItems.map(item => <article key={item.id} className="admin-content-row"><div><strong>{item.title}</strong><p>{item.section === "article" ? "مقالة" : item.section === "book" ? "المكتبة" : "اكتشاف"} · {item.status === "published" ? "منشور" : "مسودة"}</p></div><button className="admin-quiet" disabled={busy === item.id} onClick={() => toggleContent(item)}>{item.status === "published" ? "إلغاء النشر" : "نشر للزوار"}</button></article>)}</div>
      </section>
      <div className="admin-counts"><span>الإجمالي: {items.length}</span><span>بانتظار المراجعة: {items.filter(x => x.status === "pending").length}</span><span>منشور: {items.filter(x => x.status === "published").length}</span></div>
      {items.length === 0 ? <p className="admin-empty">لا توجد مشاركات حتى الآن.</p> : items.map(item => <article className="admin-submission" key={item.id}>
        <div className="admin-submission-head"><strong>{item.name}</strong><span>{labels[item.type] || "مشاركة"}</span><span className={"admin-status status-" + item.status}>{item.status === "pending" ? "بانتظار المراجعة" : item.status === "published" ? "منشورة" : "مستبعدة"}</span><time>{new Date(item.created_at).toLocaleString("ar")}</time></div>
        <p className="admin-message">{item.content}</p>
        <label htmlFor={"reply-" + item.id}>ردّ المؤسس (اختياري)</label><textarea id={"reply-" + item.id} rows={3} value={replies[item.id] || ""} onChange={e => setReplies(old => ({ ...old, [item.id]: e.target.value }))} placeholder="اكتب ردّك ليظهر أسفل مشاركة القارئ…" />
        <div className="admin-actions"><button disabled={busy === item.id} onClick={() => update(item, "published")}>نشر المشاركة وحفظ الرد</button><button className="admin-reject" disabled={busy === item.id} onClick={() => update(item, "rejected")}>استبعاد</button>{item.status !== "pending" && <button className="admin-quiet" disabled={busy === item.id} onClick={() => update(item, "pending")}>إعادتها للمراجعة</button>}</div>
      </article>)}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
    </section>}
    <footer className="admin-footer"><a href="/">العودة إلى مَدار</a><span>مساحة خاصة بإدارة الحوار</span></footer>
    <style jsx>{`
      .admin-shell{min-height:100vh;background:#10100f;color:#e9e2d5;padding:0 7% 45px;font-family:Arial,sans-serif}
      .admin-header{height:88px;border-bottom:1px solid #51432c;display:flex;align-items:center;justify-content:space-between;color:#b9ad99;font-size:13px}
      .admin-brand{font-size:30px;font-weight:800;color:#f0e8da;text-decoration:none}.admin-brand span{color:#c6a46a}
      .admin-login{max-width:460px;margin:12vh auto;padding:38px;border:1px solid #51432c;background:#171715;display:grid;gap:13px}
      .admin-login h1,.admin-title h1{font-size:36px;margin:0;color:#f0e8da}.admin-login p,.admin-title p{color:#aaa092;line-height:1.9}
      .admin-kicker{color:#c6a46a!important;font-size:11px;letter-spacing:2px}
      label{font-size:13px;color:#c6a46a}.admin-login input,.admin-submission textarea{width:100%;padding:13px;background:#201f1b;border:1px solid #655336;color:#f0e8da;font:inherit}
      button{padding:11px 17px;background:#c6a46a;color:#171511;border:0;font:inherit;cursor:pointer}button:disabled{opacity:.5;cursor:wait}
      .admin-content{max-width:980px;margin:65px auto}.admin-title{display:flex;justify-content:space-between;align-items:end;gap:25px}
      .admin-content-manager{margin:42px 0;padding:25px;border:1px solid #51432c;background:#171715}.admin-content-manager h2{font-size:23px;margin:0;color:#f0e8da}.admin-manager-note{color:#aaa092;font-size:13px;line-height:1.9}.admin-content-form{display:grid;gap:9px;max-width:760px;margin:20px 0}.admin-content-form input,.admin-content-form textarea,.admin-content-form select{width:100%;padding:12px;background:#201f1b;border:1px solid #655336;color:#f0e8da;font:inherit}.admin-content-form textarea{resize:vertical}.admin-content-list{border-top:1px solid #51432c}.admin-content-row{display:flex;justify-content:space-between;align-items:center;gap:15px;padding:14px 0;border-bottom:1px solid #51432c}.admin-content-row p{font-size:12px;color:#b9a37d;margin:5px 0 0}.admin-content-row strong{color:#eee5d6}
      .admin-counts{display:flex;gap:24px;flex-wrap:wrap;margin:30px 0;padding:17px;border-block:1px solid #51432c;color:#c6a46a;font-size:13px}
      .admin-submission{padding:24px 0;border-bottom:1px solid #51432c}.admin-submission-head{display:flex;align-items:center;gap:15px;flex-wrap:wrap}.admin-submission-head strong{font-size:17px}.admin-submission-head span,.admin-submission-head time{font-size:12px;color:#b9a37d}.admin-submission-head time{margin-right:auto}
      .admin-status{padding:4px 9px;border:1px solid #66583f}.status-published{color:#a7c99c!important}.status-rejected{color:#d49b91!important}
      .admin-message{white-space:pre-wrap;line-height:2;color:#ddd4c5;margin:20px 0}.admin-submission textarea{margin:8px 0 14px;resize:vertical;line-height:1.8}
      .admin-actions{display:flex;gap:10px;flex-wrap:wrap}.admin-reject{background:transparent;border:1px solid #9e6d61;color:#d9a99c}.admin-quiet{background:transparent;border:1px solid #766344;color:#d7c6a5}
      .admin-empty,.admin-notice{color:#d8bd8c;padding:16px 0}.admin-footer{border-top:1px solid #51432c;padding-top:22px;display:flex;justify-content:space-between;color:#8e8577;font-size:12px}.admin-footer a{color:#c6a46a}
      @media(max-width:650px){.admin-shell{padding:0 5% 35px}.admin-header{height:auto;min-height:78px;gap:12px;flex-wrap:wrap}.admin-login{padding:25px;margin:9vh auto}.admin-title{display:block}.admin-title button{margin-top:10px}.admin-counts{gap:12px}.admin-footer{gap:12px;flex-wrap:wrap}}
    `}</style>
  </main>;
}
