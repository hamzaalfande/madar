"use client";

import Link from "next/link";

const destinations = [
  { number: "01", title: "المكتبة", english: "THE LIBRARY", text: "كتب ومشاريع فكرية تفتح نوافذ جديدة على المعرفة.", href: "#library", symbol: "▤" },
  { number: "02", title: "حوارات القراء", english: "READERS' DIALOGUES", text: "مساحة للأسئلة والآراء والاختلاف البنّاء.", href: "#dialogues", symbol: "◌" },
  { number: "03", title: "مقالات وتأملات", english: "ESSAYS & THOUGHTS", text: "أفكار تستحق أن نتوقف عندها ونفكر فيها.", href: "#articles", symbol: "✳" },
];

export default function Home() {
  return (
    <main className="site-shell">
      <div className="topline"><span>منصة مستقلة للفكر والحوار</span><span className="topline-mark">MADAR — EST. 2026</span></div>
      <header className="site-header">
        <Link href="/" className="wordmark" aria-label="مَدار - الرئيسية">
          <span className="wordmark-ar">مَدار<span>.</span></span>
          <span className="wordmark-en">MADAR / IDEAS IN ORBIT</span>
        </Link>
        <nav className="main-nav" aria-label="القائمة الرئيسية">
          <Link className="active" href="/">الرئيسية</Link>
          <Link href="#library">المكتبة</Link>
          <Link href="#articles">المقالات</Link>
          <Link href="#dialogues">الحوار</Link>
          <Link href="#about">عن المنصة</Link>
        </nav>
        <Link href="#community" className="header-cta">مساحة القرّاء <span>↗</span></Link>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-image" role="img" aria-label="مكتبة هادئة تتسلل إليها أشعة الضوء" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <div className="eyebrow"><span /> فضاء للفكرة… وما وراءها</div>
          <p className="hero-overline">A SPACE FOR THOUGHT & DIALOGUE</p>
          <h1 id="hero-title">حين يبدأ<br />السؤال، <em>يتّسع</em><br />العالَم.</h1>
          <p className="hero-lead">ليست مَدار مكتبةً للقراءة فحسب؛ إنها مساحة تلتقي فيها الأفكار، وتُختبر فيها الآراء، ويجد السؤال فيها من يصغي إليه.</p>
          <div className="hero-links">
            <Link href="#library" className="gold-button">اكتشف مَدار <span>←</span></Link>
            <Link href="#about" className="text-link">حكاية المنصة <span>↗</span></Link>
          </div>
        </div>
        <div className="hero-index"><span>01</span><i /> <span>الفكرة هي البداية</span></div>
        <div className="hero-corner">مَدار<br /><span>للفكر والحوار</span></div>
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-label"><span className="small-star">✳</span> رؤيتنا</div>
        <div className="manifesto-copy">
          <p className="section-overline">BEYOND THE OBVIOUS</p>
          <h2>لا نبحث عن إجابات<br />جاهزة، بل عن <em>أسئلة</em><br />تستحق أن تُعاش.</h2>
          <p className="manifesto-text">نؤمن أن الفكرة لا تنضج في العزلة، وأن الحوار ليس سباقًا إلى الانتصار. في مَدار نقرأ لنفهم، ونسأل لنقترب، ونختلف كي نرى المشهد من زوايا أوسع.</p>
        </div>
        <div className="manifesto-aside"><span>م</span><p>كل فكرة<br />لها مدار.</p><i>✳</i></div>
      </section>

      <section className="discover section-wrap" id="library">
        <div className="section-head">
          <div><p className="section-overline">EXPLORE MADAR</p><h2>عوالمٌ <em>تستحق الاكتشاف</em></h2></div>
          <p>مساحات متعددة، يجمعها شغف واحد:<br />أن نفكر أبعد مما نعرف.</p>
        </div>
        <div className="destination-grid">
          {destinations.map((item) => (
            <Link href={item.href} className="destination-card" key={item.number}>
              <div className="destination-top"><span>{item.number} / 03</span><span className="destination-symbol">{item.symbol}</span></div>
              <p className="destination-en">{item.english}</p>
              <h3>{item.title}</h3>
              <p className="destination-text">{item.text}</p>
              <span className="destination-arrow">←</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="quote-band" id="articles">
        <span className="quote-mark">“</span>
        <p>ليست الحقيقة ما نألفه،<br />ولا يصبح الرأي حقيقةً لمجرد أننا نؤمن به.</p>
        <span className="quote-caption">من روح مَدار — مساحة لمراجعة الأفكار</span>
      </section>

      <section className="dialogue" id="dialogues">
        <div className="dialogue-art">
          <div className="dialogue-ring ring-a" /><div className="dialogue-ring ring-b" />
          <span>؟</span><i>✳</i>
        </div>
        <div className="dialogue-copy">
          <p className="section-overline">YOUR VOICE MATTERS</p>
          <h2>اقرأ الفكرة.<br /><em>ثم أضف إليها.</em></h2>
          <p>قد تقودك صفحة إلى سؤال، أو تفتح لك فكرة بابًا للاعتراض. هنا مكانك لتشارك رأيك وتساؤلك، ولتكون جزءًا من حوار لا يتوقف عند آخر سطر.</p>
          <Link href="#community" className="gold-button">ادخل إلى مجلس القرّاء <span>←</span></Link>
        </div>
      </section>

      <section className="community" id="community">
        <p className="section-overline">A THOUGHTFUL COMMUNITY</p>
        <h2>لكل قارئٍ <em>صوت.</em><br />ولكل فكرةٍ مدار.</h2>
        <p>المعرفة حوارٌ يتسع بالجميع.</p>
        <Link href="#dialogues" className="outline-button">اكتشف مساحة القرّاء <span>↗</span></Link>
      </section>

      <section className="founder" id="founder">
        <div className="founder-photo-wrap"><img src="/founder.png" alt="حمزة الفندي، مؤسس منصة مَدار" className="founder-photo" /><span className="photo-caption">THE FOUNDER / MADAR</span></div>
        <div className="founder-copy">
          <p className="section-overline">A NOTE FROM THE FOUNDER</p>
          <p className="founder-kicker">عن المؤسس</p>
          <h2>حمزة الفندي</h2>
          <p className="founder-role">كاتب وباحث ومؤسس منصة مَدار</p>
          <div className="founder-rule" />
          <p>أؤمن بأن المعرفة لا تبدأ حين نمتلك الإجابات، بل حين نمتلك الشجاعة لنسائلها. وأن العقل لا يبلغ نضجه بتكرار ما يعرف، وإنما بقدرته على مراجعة ما يظن أنه يعرف.</p>
          <p>لا أرى في الاختلاف خصومةً بالضرورة، ولا في السؤال اعتراضًا دائمًا؛ فقد يكون الاختلاف نافذةً نطل منها على ما لم نره، وقد يكون السؤال أكثر صدقًا من إجابة متعجلة.</p>
          <p>ومن هذه الرؤية جاءت مَدار: مساحة لا تبحث عن عقل يكرر الأفكار، بل عن عقول تحاورها، وتختبرها، وتمنحها فرصة للنمو والتجدد.</p>
          <span className="founder-signature">الفكرة لا تنتهي عند صاحبها.</span>
        </div>
      </section>

      <footer className="site-footer">
        <Link href="/" className="footer-wordmark">مَدار<span>.</span></Link>
        <p>مساحة للفكر والحوار والمعرفة</p>
        <div className="footer-bottom"><span>© 2026 مَدار — جميع الحقوق محفوظة</span><span>IDEAS HAVE THEIR OWN ORBITS</span></div>
      </footer>
    </main>
  );
}
