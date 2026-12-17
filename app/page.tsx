"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import VisitorCounter from "@/components/VisitorCounter";

type PublishedArticle = { id: string; title: string; slug: string; excerpt: string; category: string; published_at: string | null; };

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
  const [readerSearch, setReaderSearch] = useState("");
  const [activeReaderType, setActiveReaderType] = useState("الكل");
  const [articles, setArticles] = useState<PublishedArticle[]>([]);
  const [articleSearch, setArticleSearch] = useState("");
  const [activeArticleCategory, setActiveArticleCategory] = useState("الكل");
  const [databaseConfigured, setDatabaseConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/articles").then((response) => response.ok ? response.json() : Promise.reject()).then((data) => setArticles(Array.isArray(data.articles) ? data.articles : [])).catch(() => setArticles([]));
    fetch("/api/submissions")
      .then(async (response) => {
        if (!response.ok) throw new Error("تعذر تحميل المشاركات");
        return response.json();
      })
      .then((data) => {
        setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
        setDatabaseConfigured(data.configured === true);
        if (data.configured !== true) {
          setNotice("استقبال المشاركات غير مفعّل بعد؛ يلزم إكمال ربط قاعدة البيانات قبل استقبال مساهمات القراء.");
        }
      })
      .catch(() => {
        setDatabaseConfigured(false);
        setNotice("تعذر الاتصال بقاعدة البيانات حالياً. لن تُرسل مشاركتك حتى يعود الاتصال.");
      })
      .finally(() => setLoading(false));
  }, []);

  const articleCategories = useMemo(() => Array.from(new Set(articles.map((article) => article.category).filter(Boolean))).sort((a,b) => a.localeCompare(b, "ar")), [articles]);
  const filteredArticles = useMemo(() => {
    const term = articleSearch.trim().toLocaleLowerCase("ar");
    return articles.filter((article) => {
      const matchesTerm = !term || (article.title + " " + article.excerpt + " " + article.category).toLocaleLowerCase("ar").includes(term);
      const matchesCategory = activeArticleCategory === "الكل" || article.category === activeArticleCategory;
      return matchesTerm && matchesCategory;
    });
  }, [articles, articleSearch, activeArticleCategory]);
  const articleBrowsing = articleSearch.trim().length > 0 || activeArticleCategory !== "الكل";

  const readerTopics = useMemo(() => Array.from(new Set(submissions.map((item) => item.type))), [submissions]);
  const filteredSubmissions = useMemo(() => {
    const term = readerSearch.trim().toLocaleLowerCase("ar");
    return submissions.filter((item) => {
      const typeLabel = types.find((type) => type.value === item.type)?.label || "";
      const matchesTerm = !term || (item.name + " " + item.content + " " + (item.reply || "") + " " + typeLabel).toLocaleLowerCase("ar").includes(term);
      const matchesType = activeReaderType === "الكل" || item.type === activeReaderType;
      return matchesTerm && matchesType;
    });
  }, [submissions, readerSearch, activeReaderType]);
  const readerBrowsing = readerSearch.trim().length > 0 || activeReaderType !== "الكل";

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
      <div className="topline"><span>منصة مستقلة للفكر والحوار</span><span className="topline-mark">MADAR — IDEAS IN ORBIT</span><VisitorCounter /></div>
      <header className="site-header">
        <Link href="/" className="wordmark" aria-label="مَدار - الرئيسية"><img src="/madar-mark.svg" alt="" className="brand-mark" /><span className="wordmark-copy"><span className="wordmark-ar">مَدار</span><span className="wordmark-en">MADAR / IDEAS IN ORBIT</span></span></Link>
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
        <div className="hero-index"><span>01</span><i /><span>الفكرة هي البداية</span></div><div className="hero-corner"><img src="/madar-mark.svg" alt="" /><span><strong>مَدار</strong><small>للفكر والحوار</small></span></div>
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-label"><span className="small-star">✳</span> رؤيتنا</div>
        <div className="manifesto-copy"><p className="section-overline">BEYOND THE OBVIOUS</p><h2>لا نبحث عن إجابات<br />جاهزة، بل عن <em>أسئلة</em><br />تستحق أن تُعاش.</h2><p className="manifesto-text">نؤمن أن الفكرة لا تنضج في العزلة، وأن الحوار ليس سباقاً إلى الانتصار. في مَدار نقرأ لنفهم، ونسأل لنقترب، ونختلف كي نرى المشهد من زوايا أوسع.</p></div>
        <div className="manifesto-aside"><img src="/madar-mark.svg" alt="" /><p>كل فكرة<br />لها مدار.</p><i>✳</i></div>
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
      </section>

      <section className="library-section" id="library">
        <div className="section-wrap">
          <div className="section-head"><div><p className="section-overline">THE MADAR LIBRARY</p><h2>المكتبة <em>الفكرية</em></h2></div><p>كتب ومشاريع ومواد للقراءة والتأمل.</p></div>
          <div className="library-feature"><div className="library-emblem"><img src="/madar-mark.svg" alt="" /></div><div><span className="content-tag">المشروع الأول</span><h3>مساحة للكتب والأسئلة التي تتركها القراءة</h3><p>ستضم المكتبة الكتب والمشاريع الفكرية، مع مساحة خاصة لكل عمل تتيح للقارئ الانتقال من القراءة إلى السؤال والمناقشة.</p><Link href="#participate" className="text-link">ناقش فكرة قرأتها <span>↗</span></Link></div><span className="library-number">01</span></div>
        </div>
      </section>

      <section className="articles-section" id="articles">
        <div className="section-wrap">
          <div className="section-head"><div><p className="section-overline">ESSAYS & THOUGHTS</p><h2>المقالات <em>والتأملات</em></h2></div><p>النصوص التي تفتح نقاشاً ولا تغلقه.</p></div>
          <div className="article-search-area">
            <label className="article-search-box"><span aria-hidden="true">⌕</span><input type="search" value={articleSearch} onChange={(event) => setArticleSearch(event.target.value)} placeholder="ابحث عن مقال أو فكرة..." aria-label="ابحث في المقالات" /><button type="button" onClick={() => setArticleSearch("")} aria-label="مسح البحث" hidden={!articleSearch}>×</button></label>
            <div className="article-topics"><span className="article-topics-label">تصفّح الموضوعات</span><div className="article-topic-list"><button type="button" className={activeArticleCategory==="الكل"?"article-topic active":"article-topic"} onClick={()=>setActiveArticleCategory("الكل")}>كل الموضوعات</button>{articleCategories.map((category)=><button type="button" key={category} className={activeArticleCategory===category?"article-topic active":"article-topic"} onClick={()=>setActiveArticleCategory(category)}>{category}</button>)}</div></div>
          </div>
          {articleBrowsing ? <div className="published-articles-grid">{filteredArticles.map((article) => <article className="article-feature published-article-card" key={article.id}><div className="article-meta"><span>{article.category || "مقال فكري"}</span><span>{article.published_at ? new Date(article.published_at).toLocaleDateString("ar-JO") : "مَدار"}</span></div><h3>{article.title}</h3><p>{article.excerpt}</p><Link href={`/articles/${article.slug}`} className="gold-button">اقرأ المقال <span>←</span></Link></article>)}{filteredArticles.length===0&&<p className="empty-state">لا توجد مقالات منشورة تطابق بحثك أو الموضوع المختار.</p>}</div> : <p className="article-browse-hint">{articles.length ? "اختر موضوعاً أو اكتب كلمة للعثور على مقال. " + articles.length + " نصوص منشورة في الأرشيف." : "ستظهر الموضوعات هنا تلقائياً بعد نشر المقالات من لوحة المؤسس."}</p>}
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
          <p className="community-status" role="status">{loading ? "يجري التحقق من اتصال قاعدة البيانات…" : databaseConfigured ? "الاتصال متاح؛ المشاركات لا تظهر إلا بعد مراجعتها ونشرها." : "عرض المشاركات واستقبالها متوقف مؤقتاً إلى حين إكمال إعداد قاعدة البيانات."}</p>
          {loading ? <p className="empty-state">جارٍ تحميل المشاركات…</p> : submissions.length===0 ? <p className="empty-state">لم تُنشر مشاركات بعد. كن أول من يفتح باب الحوار.</p> : <><div className="article-search-area community-search-area"><label className="article-search-box"><span aria-hidden="true">⌕</span><input type="search" value={readerSearch} onChange={(event)=>setReaderSearch(event.target.value)} placeholder="ابحث في مشاركات القراء..." aria-label="ابحث في مشاركات القراء"/><button type="button" onClick={()=>setReaderSearch("")} aria-label="مسح البحث" hidden={!readerSearch}>×</button></label><div className="article-topics"><span className="article-topics-label">أنواع المشاركات</span><div className="article-topic-list"><button type="button" className={activeReaderType==="الكل"?"article-topic active":"article-topic"} onClick={()=>setActiveReaderType("الكل")}>كل المشاركات</button>{readerTopics.map((topic)=><button type="button" key={topic} className={activeReaderType===topic?"article-topic active":"article-topic"} onClick={()=>setActiveReaderType(topic)}>{types.find((type)=>type.value===topic)?.label||topic}</button>)}</div></div></div>{readerBrowsing ? filteredSubmissions.map((item)=><article className="reader-post" key={item.id}><div className="reader-post-head"><strong>{item.name}</strong><span>{types.find((t)=>t.value===item.type)?.label || "مشاركة"}</span><time>{new Date(item.created_at).toLocaleDateString("ar")}</time></div><p>{item.content}</p>{item.reply && <div className="author-reply"><strong>ردّ مَدار</strong><p>{item.reply}</p></div>}</article>) : <p className="article-browse-hint">اختر نوع مشاركة أو ابحث عن كلمة لقراءة ما نشره القراء. توجد {submissions.length} مشاركات منشورة.</p>}{readerBrowsing&&filteredSubmissions.length===0&&<p className="empty-state">لا توجد مشاركات تطابق البحث أو النوع المختار.</p>}</>}
        </div>
      </section>

      <section className="participate-section" id="participate">
        <div className="participate-intro"><p className="section-overline">JOIN THE CONVERSATION</p><h2>اترك أثراً<br /><em>في مدار الفكرة.</em></h2><p>اكتب باسمك ما تريد مشاركته: تعليقاً، سؤالاً، فكرة أو اعتراضاً. لن تظهر المشاركة للعامة إلا بعد مراجعتها ونشرها.</p></div>
        <form className="contribution-form" onSubmit={submitContribution}>
          <label htmlFor="reader-name">الاسم الذي سيظهر للقراء</label><input id="reader-name" value={name} onChange={(event)=>setName(event.target.value)} required minLength={2} maxLength={60} placeholder="اكتب اسمك" />
          <label htmlFor="reader-type">نوع المشاركة</label><select id="reader-type" value={kind} onChange={(event)=>setKind(event.target.value as Submission["type"])}>{types.map((item)=><option key={item.value} value={item.value}>{item.label}</option>)}</select>
          <label htmlFor="reader-content">مشاركتك</label><textarea id="reader-content" value={content} onChange={(event)=>setContent(event.target.value)} required minLength={8} maxLength={4000} rows={6} placeholder="اكتب سؤالك أو رأيك أو اعتراضك هنا..." />
          <button className="gold-button submit-button" type="submit" disabled={sending || databaseConfigured !== true}>{sending?"جارٍ الإرسال…":databaseConfigured === true?"إرسال المشاركة":"المشاركة غير متاحة حالياً"} <span>←</span></button>
          {notice && <p className="form-notice" role="status">{notice}</p>}
        </form>
      </section>

      <section className="founder" id="founder">
        <div className="founder-photo-wrap"><img src="/founder.png" alt="مؤسس منصة مَدار" className="founder-photo" /><span className="photo-caption">THE FOUNDER / MADAR</span></div>
        <div className="founder-copy"><p className="section-overline">A NOTE FROM THE FOUNDER</p><p className="founder-kicker">عن المؤسس</p><h2>حمزة الفندي</h2><p className="founder-role">كاتب وباحث ومؤسس منصة مَدار</p><div className="founder-rule" /><p>أؤمن بأن المعرفة لا تبدأ حين نمتلك الإجابات، بل حين نمتلك الشجاعة لنسائلها. وأن العقل لا يبلغ نضجه بتكرار ما يعرف، وإنما بقدرته على مراجعة ما يظن أنه يعرف.</p><p>لا أرى في الاختلاف خصومةً بالضرورة، ولا في السؤال اعتراضاً دائماً؛ فقد يكون الاختلاف نافذةً نطل منها على ما لم نره، وقد يكون السؤال أكثر صدقاً من إجابة متعجلة.</p><p>ومن هذه الرؤية جاءت مَدار: مساحة لا تبحث عن عقل يكرر الأفكار، بل عن عقول تحاورها، وتختبرها، وتمنحها فرصة للنمو والتجدد.</p><span className="founder-signature">الفكرة لا تنتهي عند صاحبها.</span></div>
      </section>

      <footer className="site-footer"><Link href="/" className="footer-wordmark"><img src="/madar-mark.svg" alt="" /><span className="footer-name">مَدار</span></Link><p>مساحة للفكر والحوار والمعرفة</p><div className="footer-bottom"><span>© 2026 مَدار — جميع الحقوق محفوظة</span><span>IDEAS HAVE THEIR OWN ORBITS</span></div></footer>
    </main>
  );
}
