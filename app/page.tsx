"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type ContentEntry = { id: string; section: "article" | "book" | "discovery"; title: string; summary: string; body: string; created_at: string };

type Submission = {
  id: string;
  name: string;
  type: "comment" | "question" | "idea" | "objection";
  content: string;
  reply: string | null;
  created_at: string;
};

const areas = [
  { id: "library", no: "01", title: "المكتبة", english: "THE LIBRARY", description: "مساحة للكتب والمشاريع الفكرية وما يتصل بها من قراءات.", symbol: "▤" },
  { id: "articles", no: "02", title: "المقالات", english: "ESSAYS & THOUGHTS", description: "نصوص وتأملات تفتح باباً للتفكير والنقاش.", symbol: "✳" },
  { id: "dialogues", no: "03", title: "الحوار", english: "OPEN DIALOGUE", description: "أسئلة واعتراضات وآراء يضيفها القراء إلى الفكرة.", symbol: "◌" },
  { id: "community", no: "04", title: "مجلس القراء", english: "READERS' COMMUNITY", description: "مجتمع يلتقي فيه القراء وتظهر فيه المشاركات المنشورة.", symbol: "⌘" },
];

const types = [
  { value: "comment", label: "تعليق" },
  { value: "question", label: "سؤال" },
  { value: "idea", label: "فكرة أو رأي" },
  { value: "objection", label: "اعتراض أو مناقشة" },
] as const;

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Submission["type"]>("question");
  const [content, setContent] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [contentEntries, setContentEntries] = useState<ContentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/content").then(async (response) => { if (!response.ok) throw new Error("تعذر تحميل المحتوى"); return response.json(); }).then((data) => setContentEntries(Array.isArray(data.content) ? data.content : [])).catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/submissions")
      .then(async (response) => {
        if (!response.ok) throw new Error("تعذر تحميل المشاركات");
        return response.json();
      })
      .then((data) => { setSubmissions(Array.isArray(data.submissions) ? data.submissions : []); if (data.configured === false) setNotice("منطقة المشاركات جاهزة، ويتبقى ربط قاعدة بيانات المنصة لتفعيل الإرسال والنشر."); })
      .catch(() => setNotice("عرض المشاركات المنشورة غير متاح حالياً. يمكن إرسال مشاركة بعد إعداد قاعدة البيانات."))
      .finally(() => setLoading(false));
  }, []);

  const filteredAreas = useMemo(() => {
    const normalized = query.trim();
    return areas.filter((area) => {
      const matchesQuery = !normalized || `${area.title} ${area.english} ${area.description}`.includes(normalized);
      const matchesFilter = activeFilter === "all" || area.id === activeFilter;
      return matchesQuery && matchesFilter;
    });
  }, [query, activeFilter]);

  async function submitContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    if (name.trim().length < 2 || content.trim().length < 8) {
      setNotice("اكتب اسماً من حرفين على الأقل ومشاركة لا تقل عن 8 أحرف.");
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), type: kind, content: content.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر إرسال المشاركة.");
      setName("");
      setContent("");
      setNotice("وصلت مشاركتك بنجاح، وستظهر في مجلس القراء بعد مراجعتها ونشرها.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "حدث خطأ غير متوقع.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="site-shell">
      <div className="topline"><span>منصة مستقلة للفكر والحوار</span><span className="topline-mark">MADAR — IDEAS IN ORBIT</span></div>
      <header className="site-header">
        <Link href="/" className="wordmark" aria-label="مَدار - الرئيسية"><span className="wordmark-ar">مَدار<span>.</span></span><span className="wordmark-en">MADAR / IDEAS IN ORBIT</span></Link>
        <nav className="main-nav" aria-label="القائمة الرئيسية">
          <Link className="active" href="#home">الرئيسية</Link><Link href="#discover">الاكتشاف</Link><Link href="#library">المكتبة</Link><Link href="#articles">المقالات</Link><Link href="#dialogues">الحوار</Link><Link href="#community">المجتمع</Link>
        </nav>
        <Link href="#participate" className="header-cta">شارك بفكرتك <span>↗</span></Link>
      </header>

      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-image" role="img" aria-label="مكتبة هادئة تتسلل إليها أشعة الضوء" /><div className="hero-shade" />
        <div className="hero-copy">
          <div className="eyebrow"><span /> فضاء للفكرة… وما وراءها</div>
          <p className="hero-overline">A SPACE FOR THOUGHT & DIALOGUE</p>
          <h1 id="hero-title">حين يبدأ<br />السؤال، <em>يتّسع</em><br />العالَم.</h1>
          <p className="hero-lead">ليست مَدار مكتبةً للقراءة فحسب؛ إنها مساحة تلتقي فيها الأفكار، وتُختبر فيها الآراء، ويجد السؤال فيها من يصغي إليه.</p>
          <div className="hero-links"><Link href="#discover" className="gold-button">اكتشف مَدار <span>←</span></Link><Link href="#about" className="text-link">حكاية المنصة <span>↗</span></Link></div>
        </div>
        <div className="hero-index"><span>01</span><i /><span>الفكرة هي البداية</span></div><div className="hero-corner">مَدار<br /><span>للفكر والحوار</span></div>
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-label"><span className="small-star">✳</span> رؤيتنا</div>
        <div className="manifesto-copy"><p className="section-overline">BEYOND THE OBVIOUS</p><h2>لا نبحث عن إجابات<br />جاهزة، بل عن <em>أسئلة</em><br />تستحق أن تُعاش.</h2><p className="manifesto-text">نؤمن أن الفكرة لا تنضج في العزلة، وأن الحوار ليس سباقاً إلى الانتصار. في مَدار نقرأ لنفهم، ونسأل لنقترب، ونختلف كي نرى المشهد من زوايا أوسع.</p></div>
        <div className="manifesto-aside"><span>م</span><p>كل فكرة<br />لها مدار.</p><i>✳</i></div>
      </section>

      <section className="discover section-wrap" id="discover">
        <div className="section-head"><div><p className="section-overline">EXPLORE MADAR</p><h2>اكتشف <em>مساحات مَدار</em></h2></div><p>اختر المساحة التي تقودك إلى فكرتك التالية.</p></div>
        <div className="discovery-tools">
          <input aria-label="ابحث في أقسام مَدار" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن مكتبة أو مقال أو حوار..." />
          <div className="filter-chips">{[{value:"all",label:"الكل"},...areas.map((area)=>({value:area.id,label:area.title}))].map((filter)=><button type="button" key={filter.value} className={activeFilter===filter.value?"filter-chip selected":"filter-chip"} onClick={()=>setActiveFilter(filter.value)}>{filter.label}</button>)}</div>
        </div>
        <div className="destination-grid">
          {filteredAreas.map((area) => <Link href={`#${area.id}`} className="destination-card" key={area.id}><div className="destination-top"><span>{area.no} / 04</span><span className="destination-symbol">{area.symbol}</span></div><p className="destination-en">{area.english}</p><h3>{area.title}</h3><p className="destination-text">{area.description}</p><span className="destination-arrow">←</span></Link>)}
          {filteredAreas.length===0 && <p className="empty-state">لا توجد مساحة تطابق بحثك. جرّب كلمة أخرى.</p>}
        </div>
        {contentEntries.some(item => item.section === "discovery") && <div className="live-discoveries"><h3>اكتشافات مَدار</h3>{contentEntries.filter(item => item.section === "discovery").map(item => <article key={item.id}><span>من مَدار</span><h4>{item.title}</h4><p>{item.summary}</p></article>)}</div>}
      </section>

      <section className="library-section" id="library">
        <div className="section-wrap">
          <div className="section-head"><div><p className="section-overline">THE MADAR LIBRARY</p><h2>المكتبة <em>الفكرية</em></h2></div><p>كتب ومشاريع ومواد للقراءة والتأمل.</p></div>
          <div className="library-feature"><div className="library-emblem">مَ<br />دار</div><div><span className="content-tag">المشروع الأول</span><h3>مساحة للكتب والأسئلة التي تتركها القراءة</h3><p>ستضم المكتبة الكتب والمشاريع الفكرية، مع مساحة خاصة لكل عمل تتيح للقارئ الانتقال من القراءة إلى السؤال والمناقشة.</p><Link href="#participate" className="text-link">ناقش فكرة قرأتها <span>↗</span></Link></div><span className="library-number">01</span></div>
          {contentEntries.filter(item => item.section === "book").map(item => <article className="library-entry" key={item.id}><span className="content-tag">من المكتبة</span><h3>{item.title}</h3><p>{item.summary}</p>{item.body && <details><summary>تفاصيل العمل</summary><p>{item.body}</p></details>}<Link href="#participate" className="text-link">ناقش هذا العمل <span>↗</span></Link></article>)}
        </div>
      </section>

      <section className="articles-section" id="articles">
        <div className="section-wrap">
          <div className="section-head"><div><p className="section-overline">ESSAYS & THOUGHTS</p><h2>المقالات <em>والتأملات</em></h2></div><p>النصوص التي تفتح نقاشاً ولا تغلقه.</p></div>
          <article className="article-feature"><div className="article-meta"><span>النص الفكري الأول</span><span>قيد التجهيز للنشر</span></div><h3>الحقيقة والكذب</h3><p>ثنائية تبدو واضحة للوهلة الأولى، لكنها تفتح أسئلة عن المعرفة والاعتقاد واللغة وما نعدّه حقيقة.</p><Link href="#participate" className="gold-button">ابدأ نقاشاً حول الفكرة <span>←</span></Link></article>
          {contentEntries.filter(item => item.section === "article").map(item => <article className="article-feature live-article" key={item.id}><div className="article-meta"><span>مقالة منشورة</span><span>{new Date(item.created_at).toLocaleDateString("ar")}</span></div><h3>{item.title}</h3><p>{item.summary}</p>{item.body && <details><summary>اقرأ النص</summary><p className="article-body">{item.body}</p></details>}<Link href="#participate" className="gold-button">ناقش المقالة <span>←</span></Link></article>)}
        </div>
      </section>

      <section className="quote-band"><span className="quote-mark">“</span><p>ليست الحقيقة ما نألفه،<br />ولا يصبح الرأي حقيقةً لمجرد أننا نؤمن به.</p><span className="quote-caption">من روح مَدار — مساحة لمراجعة الأفكار</span></section>

      <section className="dialogue" id="dialogues">
        <div className="dialogue-art"><div className="dialogue-ring ring-a" /><div className="dialogue-ring ring-b" /><span>؟</span><i>✳</i></div>
        <div className="dialogue-copy"><p className="section-overline">YOUR VOICE MATTERS</p><h2>اقرأ الفكرة.<br /><em>ثم أضف إليها.</em></h2><p>هل أثارت القراءة سؤالاً؟ هل لديك رأي مخالف أو اعتراض؟ اكتب مشاركتك، وستصل إلى صاحب المنصة لمراجعتها والرد عليها.</p><Link href="#participate" className="gold-button">شارك في الحوار <span>←</span></Link></div>
      </section>

      <section className="community" id="community">
        <p className="section-overline">A THOUGHTFUL COMMUNITY</p><h2>لكل قارئٍ <em>صوت.</em><br />ولكل فكرةٍ مدار.</h2><p>المعرفة حوارٌ يتسع بالجميع.</p>
        <div className="published-community"><div className="community-heading"><h3>من مجلس القراء</h3><span>{submissions.length} مشاركة منشورة</span></div>
          {loading ? <p className="empty-state">جارٍ تحميل المشاركات…</p> : submissions.length===0 ? <p className="empty-state">لم تُنشر مشاركات بعد. كن أول من يفتح باب الحوار.</p> : submissions.map((item)=><article className="reader-post" key={item.id}><div className="reader-post-head"><strong>{item.name}</strong><span>{types.find((t)=>t.value===item.type)?.label || "مشاركة"}</span><time>{new Date(item.created_at).toLocaleDateString("ar")}</time></div><p>{item.content}</p>{item.reply && <div className="author-reply"><strong>ردّ مَدار</strong><p>{item.reply}</p></div>}</article>)}
        </div>
      </section>

      <section className="participate-section" id="participate">
        <div className="participate-intro"><p className="section-overline">JOIN THE CONVERSATION</p><h2>اترك أثراً<br /><em>في مدار الفكرة.</em></h2><p>اكتب باسمك ما تريد مشاركته: تعليقاً، سؤالاً، فكرة أو اعتراضاً. لن تظهر المشاركة للعامة إلا بعد مراجعتها ونشرها.</p></div>
        <form className="contribution-form" onSubmit={submitContribution}>
          <label htmlFor="reader-name">الاسم الذي سيظهر للقراء</label><input id="reader-name" value={name} onChange={(event)=>setName(event.target.value)} required minLength={2} maxLength={60} placeholder="اكتب اسمك" />
          <label htmlFor="reader-type">نوع المشاركة</label><select id="reader-type" value={kind} onChange={(event)=>setKind(event.target.value as Submission["type"])}>{types.map((item)=><option key={item.value} value={item.value}>{item.label}</option>)}</select>
          <label htmlFor="reader-content">مشاركتك</label><textarea id="reader-content" value={content} onChange={(event)=>setContent(event.target.value)} required minLength={8} maxLength={4000} rows={6} placeholder="اكتب سؤالك أو رأيك أو اعتراضك هنا..." />
          <button className="gold-button submit-button" type="submit" disabled={sending}>{sending?"جارٍ الإرسال…":"إرسال المشاركة"} <span>←</span></button>
          {notice && <p className="form-notice" role="status">{notice}</p>}
        </form>
      </section>

      <section className="founder" id="founder">
        <div className="founder-photo-wrap"><img src="/founder.png" alt="مؤسس منصة مَدار" className="founder-photo" /><span className="photo-caption">THE FOUNDER / MADAR</span></div>
        <div className="founder-copy"><p className="section-overline">A NOTE FROM THE FOUNDER</p><p className="founder-kicker">عن المؤسس</p><h2>حمزة الفندي</h2><p className="founder-role">كاتب وباحث ومؤسس منصة مَدار</p><div className="founder-rule" /><p>أؤمن بأن المعرفة لا تبدأ حين نمتلك الإجابات، بل حين نمتلك الشجاعة لنسائلها. وأن العقل لا يبلغ نضجه بتكرار ما يعرف، وإنما بقدرته على مراجعة ما يظن أنه يعرف.</p><p>لا أرى في الاختلاف خصومةً بالضرورة، ولا في السؤال اعتراضاً دائماً؛ فقد يكون الاختلاف نافذةً نطل منها على ما لم نره، وقد يكون السؤال أكثر صدقاً من إجابة متعجلة.</p><p>ومن هذه الرؤية جاءت مَدار: مساحة لا تبحث عن عقل يكرر الأفكار، بل عن عقول تحاورها، وتختبرها، وتمنحها فرصة للنمو والتجدد.</p><span className="founder-signature">الفكرة لا تنتهي عند صاحبها.</span></div>
      </section>

      <footer className="site-footer"><Link href="/" className="footer-wordmark">مَدار<span>.</span></Link><p>مساحة للفكر والحوار والمعرفة</p><p><Link href="/admin" className="text-link">إدارة المنصة ↗</Link></p><div className="footer-bottom"><span>© 2026 مَدار — جميع الحقوق محفوظة</span><span>IDEAS HAVE THEIR OWN ORBITS</span></div></footer>
    </main>
  );
}
