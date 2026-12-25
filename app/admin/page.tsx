"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import BooksManager from "@/components/admin/BooksManager";

type Submission = { id:string; name:string; type:string; content:string; reply:string|null; status:string; created_at:string };
type Article = { id:string; title:string; slug:string; excerpt:string; category:string; content:string; status:string };
const kindLabels: Record<string,string> = { comment:"تعليق", question:"سؤال", idea:"فكرة أو رأي", objection:"اعتراض" };

export default function AdminDashboard() {
  const [submissions,setSubmissions]=useState<Submission[]>([]);
  const [articles,setArticles]=useState<Article[]>([]);
  const [replies,setReplies]=useState<Record<string,string>>({});
  const [form,setForm]=useState({id:"",title:"",slug:"",excerpt:"",category:"",content:"",status:"draft"});
  const [message,setMessage]=useState("جارٍ تحميل لوحة المؤسس…");
  const [visitorTotal,setVisitorTotal]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  async function load() {
    const [s,a,v]=await Promise.all([fetch("/api/admin/submissions"),fetch("/api/admin/articles"),fetch("/api/admin/stats",{cache:"no-store"})]);
    if(s.status===401||a.status===401){window.location.href="/admin/login";return;}
    const sd=await s.json(), ad=await a.json(), vd=await v.json();
    if(v.ok && Number.isSafeInteger(vd.totalVisitors)) setVisitorTotal(vd.totalVisitors);
    if(!s.ok||!a.ok){setMessage(sd.error||ad.error||"تعذر تحميل البيانات. شغّل تحديث قاعدة البيانات أولاً.");return;}
    setSubmissions(sd.submissions||[]);setArticles(ad.articles||[]);setMessage("");
  }
  useEffect(()=>{load().catch(()=>setMessage("تعذر الاتصال بالخادم."));},[]);
  async function updateSubmission(item:Submission,status:string) {
    setBusy(true);setMessage("");
    const response=await fetch("/api/admin/submissions",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:item.id,status,reply:replies[item.id]??item.reply??""})});
    const data=await response.json();setBusy(false);
    if(!response.ok){setMessage(data.error||"تعذر حفظ المشاركة.");return;}
    await load();setMessage("تم حفظ قرار المراجعة والرد.");
  }
  function editArticle(article:Article){setForm({...article,status:article.status});window.scrollTo({top:0,behavior:"smooth"});}
  async function saveArticle(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage("");
    const response=await fetch("/api/articles",{method:form.id?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
    const data=await response.json();setBusy(false);
    if(!response.ok){setMessage(data.error||"تعذر حفظ المقال.");return;}
    setForm({id:"",title:"",slug:"",excerpt:"",category:"",content:"",status:"draft"});await load();setMessage("تم حفظ المقال.");
  }
  async function deleteArticle(id:string){
    if(!window.confirm("هل تريد حذف هذا المقال نهائياً؟"))return;
    const response=await fetch("/api/articles?id="+encodeURIComponent(id),{method:"DELETE"});
    if(!response.ok){setMessage("تعذر حذف المقال.");return;}await load();setMessage("حُذف المقال.");
  }
  async function signOut(){
    await fetch("/api/admin/logout",{method:"POST"});window.location.href="/admin/login";
  }
  function renderSubmission(item:Submission) {
    return <article className="admin-submission" key={item.id}><div className="admin-submission-meta"><strong>{item.name}</strong><span>{kindLabels[item.type]||item.type}</span><span>{item.status==="pending"?"قيد المراجعة":item.status==="published"?"منشورة":"مرفوضة"}</span><time>{new Date(item.created_at).toLocaleDateString("ar-JO")}</time></div><p>{item.content}</p><label htmlFor={"reply-"+item.id}>رد المؤسس (اختياري)</label><textarea id={"reply-"+item.id} rows={3} value={replies[item.id]??item.reply??""} onChange={e=>setReplies(old=>({...old,[item.id]:e.target.value}))}/><div className="admin-actions"><button disabled={busy} onClick={()=>updateSubmission(item,"published")} className="admin-primary">نشر / حفظ الرد</button><button disabled={busy} onClick={()=>updateSubmission(item,"rejected")} className="admin-secondary">رفض</button><button disabled={busy} onClick={()=>updateSubmission(item,"pending")} className="admin-secondary">إعادة للمراجعة</button></div></article>;
  }

  return <main className="admin-shell"><header className="admin-header"><div><p className="section-overline">MADAR / FOUNDER DESK</p><h1>لوحة المؤسس</h1><p>إدارة مشاركات القراء والمقالات المنشورة.</p></div><div className="admin-actions"><Link href="/" className="admin-back">عرض الموقع ↗</Link><button onClick={signOut} className="admin-secondary">تسجيل الخروج</button></div></header>
    {visitorTotal!==null&&<section className="visitor-admin-panel" aria-label="إجمالي زوار مَدار"><div><span className="visitor-admin-kicker">MADAR / VISITOR ARCHIVE</span><h2>أثر مَدار في العقول</h2><p>إجمالي الزوار الفريدين منذ بدء العدّ</p></div><strong dir="ltr">{visitorTotal.toLocaleString("en-US")}</strong><span className="visitor-admin-seal" aria-hidden="true">✳</span></section>}
    {message&&<p className="admin-message" role="status">{message}</p>}
    <section className="admin-panel"><div className="admin-panel-head"><h2>الحوار والأسئلة</h2><span>{submissions.filter(x=>x.type==="question"||x.type==="objection").length} مشاركة</span></div>
      {submissions.filter(x=>x.type==="question"||x.type==="objection").length===0?<p className="admin-muted">لا توجد أسئلة أو اعتراضات حالياً.</p>:submissions.filter(x=>x.type==="question"||x.type==="objection").map(item=>renderSubmission(item))}
    </section>
    <section className="admin-panel"><div className="admin-panel-head"><h2>مجلس القراء والمشاركات</h2><span>{submissions.filter(x=>x.type==="comment"||x.type==="idea").length} مشاركة</span></div>
      {submissions.filter(x=>x.type==="comment"||x.type==="idea").length===0?<p className="admin-muted">لا توجد تعليقات أو أفكار حالياً.</p>:submissions.filter(x=>x.type==="comment"||x.type==="idea").map(item=>renderSubmission(item))}
    </section>
    <BooksManager />
    <section className="admin-panel"><div className="admin-panel-head"><h2>{form.id?"تحرير مقال":"إضافة مقال جديد"}</h2><span>المقالات والتأملات</span></div><form className="admin-article-form" onSubmit={saveArticle}><label>عنوان المقال</label><input required minLength={3} maxLength={180} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/><label>الرابط المختصر (أحرف إنجليزية وأرقام وشرطة)</label><input required pattern="[a-z0-9-]{2,180}" value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})}/><label>ملخص المقال</label><textarea rows={2} maxLength={500} value={form.excerpt} onChange={e=>setForm({...form,excerpt:e.target.value})}/><label>الموضوع / التصنيف</label><input required minLength={2} maxLength={60} value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="مثلاً: الفلسفة، المعرفة، المجتمع"/><label>النص الكامل</label><textarea required rows={12} maxLength={30000} value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/><label>حالة المقال</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="draft">مسودة</option><option value="published">نشر للعامة</option></select><div className="admin-actions"><button disabled={busy} className="admin-primary">{busy?"جارٍ الحفظ…":form.id?"حفظ التعديلات":"حفظ المقال"}</button>{form.id&&<button type="button" className="admin-secondary" onClick={()=>setForm({id:"",title:"",slug:"",excerpt:"",category:"",content:"",status:"draft"})}>إلغاء التحرير</button>}</div></form></section>
    <section className="admin-panel"><div className="admin-panel-head"><h2>المقالات المحفوظة</h2><span>{articles.length} مقال</span></div>{articles.map(article=><div className="admin-article-row" key={article.id}><div><strong>{article.title}</strong><small>/{article.slug} · {article.category} · {article.status==="published"?"منشور":"مسودة"}</small></div><div className="admin-actions"><button className="admin-secondary" onClick={()=>editArticle(article)}>تحرير</button><button className="admin-secondary" onClick={()=>deleteArticle(article.id)}>حذف</button></div></div>)}</section>
  </main>;
}
