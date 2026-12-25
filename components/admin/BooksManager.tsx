"use client";

import { useEffect, useState, type FormEvent } from "react";

type Book = { id: string; title: string; author: string; category: string; description: string; file_path: string; file_url: string; status: string; };
type Form = { id: string; title: string; author: string; category: string; description: string; file_path: string; file_url: string; status: string; };

const empty: Form = { id: "", title: "", author: "", category: "فلسفة", description: "", file_path: "", file_url: "", status: "draft" };

export default function BooksManager() {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const response = await fetch("/api/admin/books", { cache: "no-store" });
    if (response.status === 401) { window.location.href = "/admin/login"; return; }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "تعذر تحميل الكتب.");
    setBooks(data.books || []);
  }

  useEffect(() => { load().catch((error) => setNotice(error.message)); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setNotice("");
    try {
      let file_path = form.file_path;
      let file_url = form.file_url;
      if (file) {
        const upload = new FormData(); upload.append("file", file);
        const uploaded = await fetch("/api/admin/books/upload", { method: "POST", body: upload });
        const uploadData = await uploaded.json();
        if (!uploaded.ok) throw new Error(uploadData.error || "تعذر رفع الملف.");
        file_path = uploadData.file_path; file_url = uploadData.file_url;
      }
      if (!file_path || !file_url) throw new Error("ارفع ملف PDF للكتاب قبل الحفظ.");
      const payload = { ...form, file_path, file_url };
      const response = await fetch("/api/books", { method: form.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ الكتاب.");
      setForm(empty); setFile(null); await load(); setNotice("تم حفظ الكتاب. سيظهر في المكتبة الرئيسية إذا كانت حالته منشورة.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "حدث خطأ غير متوقع.");
    } finally { setBusy(false); }
  }

  function edit(book: Book) {
    setForm({ id: book.id, title: book.title, author: book.author || "", category: book.category, description: book.description, file_path: book.file_path, file_url: book.file_url, status: book.status });
    setFile(null); setNotice(""); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(book: Book) {
    if (!window.confirm(`حذف «${book.title}» وملف PDF المرتبط به؟`)) return;
    const response = await fetch("/api/books?id=" + encodeURIComponent(book.id), { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setNotice(data.error || "تعذر حذف الكتاب."); return; }
    await load(); setNotice("تم حذف الكتاب وملفه.");
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-head"><h2>{form.id ? "تحرير كتاب" : "مكتبة الكتب"}</h2><span>{books.length} كتاب محفوظ</span></div>
      <p className="admin-muted">كل كتاب يُدار هنا بصورة مستقلة، ويظهر في قسم المكتبة بالصفحة الرئيسية بعد نشره. ارفع ملف PDF وأضف شرحاً تعريفياً للقارئ.</p>
      <form className="admin-article-form" onSubmit={save}>
        <label htmlFor="book-title">عنوان الكتاب</label><input id="book-title" required minLength={2} maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <label htmlFor="book-author">المؤلف</label><input id="book-author" maxLength={120} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
        <label htmlFor="book-category">التصنيف</label><input id="book-category" required minLength={2} maxLength={80} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="فلسفة، فكر، تاريخ..." />
        <label htmlFor="book-description">الشرح والتقديم الفلسفي للكتاب</label><textarea id="book-description" required minLength={10} maxLength={12000} rows={7} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="اكتب للقارئ فكرة الكتاب وأهميته والأسئلة التي يفتحها..." />
        <label htmlFor="book-file">ملف الكتاب (PDF فقط، حتى 50 ميغابايت){form.file_url && !file ? " — يوجد ملف مرفوع حالياً" : ""}</label><input id="book-file" type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <label htmlFor="book-status">حالة الكتاب</label><select id="book-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="draft">مسودة — لا يظهر للعامة</option><option value="published">نشر في الصفحة الرئيسية</option></select>
        <div className="admin-actions"><button disabled={busy} className="admin-primary">{busy ? "جارٍ الرفع والحفظ…" : form.id ? "حفظ تعديلات الكتاب" : "رفع الكتاب وحفظه"}</button>{form.id && <button type="button" className="admin-secondary" onClick={() => { setForm(empty); setFile(null); }}>إلغاء التحرير</button>}</div>
      </form>
      {notice && <p className="admin-message" role="status">{notice}</p>}
      <div className="admin-book-list">{books.map((book) => <article className="admin-article-row" key={book.id}><div><strong>{book.title}</strong><small>{book.author || "مؤلف غير محدد"} · {book.category} · {book.status === "published" ? "منشور" : "مسودة"}</small></div><div className="admin-actions"><a className="admin-back" href={book.file_url} target="_blank" rel="noopener noreferrer">معاينة PDF ↗</a><button className="admin-secondary" onClick={() => edit(book)}>تحرير</button><button className="admin-secondary" onClick={() => remove(book)}>حذف</button></div></article>)}</div>
    </section>
  );
}
