"use client";
import Link from "next/link";

const sections = [
  {
    number: "01",
    icon: "▤",
    title: "المكتبة",
    description: "كتب ومشاريع فكرية تفتح أبوابًا جديدة للمعرفة.",
    href: "#library",
  },
  {
    number: "02",
    icon: "◉",
    title: "حوارات القراء",
    description: "مساحة يلتقي فيها القراء وتتعدد فيها وجهات النظر.",
    href: "#dialogues",
  },
  {
    number: "03",
    icon: "✧",
    title: "مقالات وتأملات",
    description: "أفكار تستحق التأمل، وقضايا تستحق النقاش.",
    href: "#articles",
  },
  {
    number: "04",
    icon: "◎",
    title: "مجتمع مَدار",
    description: "مجتمع يجمع العقول الشغوفة بالبحث والمعرفة.",
    href: "#community",
  },
];

export default function Home() {
  return (
    <main className="madar">

      {/* Navigation */}
      <header className="header">
        <Link href="/" className="brand">
          <span className="brand-symbol">مَدار<span>.</span></span>
          <small>مساحة للفكر والحوار</small>
        </Link>

        <nav className="navigation">
          <Link href="/" className="nav-active">الرئيسية</Link>
          <Link href="#about">عن مَدار</Link>
          <Link href="#library">المكتبة</Link>
          <Link href="#dialogues">حوارات القراء</Link>
          <Link href="#articles">مقالات وتأملات</Link>
        </nav>

        <Link href="#community" className="login-button">
          دخول القراء <span>←</span>
        </Link>
      </header>

      {/* Hero */}
      <section className="hero">

        <div className="hero-content">
          <span className="eyebrow">
            <span className="gold-line" />
            مساحة للفكر والحوار والمعرفة
          </span>

          <h1>
            ليست كل الأسئلة
            <br />
            تبحث عن <span>إجابة،</span>
            <br />
            بعضها يبحث عن عقلٍ
            <br />
            <span>يحاورها.</span>
          </h1>          <p
            style={{
              marginTop: "28px",
              color: "#b18a55",
              fontSize: "16px",
              fontWeight: 600,
              letterSpacing: "0.5px",
            }}
          >
            حمزة الفندي — مؤسس منصة مَدار
          </p>

          <p className="hero-description">
            مَدار مساحة فكرية تجمع العقول،
            وتفتح أبواب النقاش حول قضايا الإنسان
            والعلم والدين والمجتمع والحياة.
          </p>

          <div className="hero-actions">
            <Link href="#library" className="primary-button">
              اكتشف مشاريعنا الفكرية <span>←</span>
            </Link>

            <Link href="#about" className="secondary-button">
              اكتشف مَدار
            </Link>
          </div>

          <div className="hero-note">
            <span>فكرة</span>
            <i />
            <span>حوار</span>
            <i />
            <span>معرفة</span>
          </div>
        </div>

        {/* Orbital artwork */}
        <div className="hero-art" aria-label="رسم رمزي للمدارات والأفكار">
          <div className="art-glow" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />

          <div className="orbit-center">
            <span className="center-star">✧</span>
            <strong>مَدار</strong>
            <small>الفكرة هي البداية</small>
          </div>

          <span className="orbit-dot dot-one" />
          <span className="orbit-dot dot-two" />
          <span className="orbit-dot dot-three" />

          <div className="art-caption">
            <span>01 — THE IDEA</span>
            <span>كل فكرة لها مدار</span>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="intro-strip" id="about">
        <div className="intro-mark">م</div>
        <div>
          <span className="section-kicker">فلسفة مَدار</span>
          <h2>الفكرة لا تنتهي عند صاحبها</h2>
          <p>
            هنا تبدأ الأسئلة، وتتعدد الرؤى،
            ويصبح الحوار طريقًا إلى معرفة أعمق.
          </p>
        </div>
        <span className="intro-decoration">∞</span>
      </section>

      {/* Sections */}
      <section className="sections" id="library">
        <div className="section-heading">
          <div>
            <span className="section-kicker">اكتشف عوالم مَدار</span>
            <h2>أكثر من مساحة للقراءة</h2>
          </div>
          <p>
            لكل فكرة طريق، ولكل قارئ مساحة،
            ولكل سؤال مدار.
          </p>
        </div>

        <div className="section-grid">
          {sections.map((item) => (
            <Link
              href={item.href}
              className="section-card"
              key={item.number}
            >
              <div className="card-top">
                <span className="card-number">{item.number}</span>
                <span className="card-icon">{item.icon}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="card-arrow">←</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Dialogues */}
      <section className="dialogue-section" id="dialogues">
        <div className="dialogue-content">
          <span className="section-kicker">مساحة الحوار</span>
          <h2>
            لا تكتفِ بأن تقرأ الفكرة،
            <br />
            <span>كن جزءًا من تطويرها.</span>
          </h2>
          <p>
            اقرأ، تساءل، ناقش، وشارك رؤيتك.
            ففي مَدار لا تكون القراءة نهاية الرحلة،
            بل بدايتها.
          </p>
          <Link href="#community" className="light-button">
            شارك في الحوار <span>←</span>
          </Link>
        </div>
        <div className="dialogue-symbol">؟</div>
      </section>

      {/* Articles */}
      <section className="articles" id="articles">
        <span className="section-kicker">مساحات للتأمل</span>
        <h2>الفكر رحلة لا محطة</h2>
        <p>
          نؤمن أن المعرفة لا تنمو بالتلقي وحده،
          بل بالسؤال والبحث والاختلاف والحوار.
        </p>
      </section>

      {/* Community */}
      <section className="community" id="community">
        <span className="community-symbol">◎</span>
        <h2>لكل عقلٍ مدار</h2>
        <p>
          انضم إلى مساحة تجمع القراء،
          وتمنح أفكارهم فرصة لأن تُسمع وتُناقش.
        </p>
        <Link href="#dialogues" className="primary-button">
          اكتشف مساحة القراء ←
        </Link>
      </section>

      {/* Footer */}
           <section
        id="founder"
        style={{
          padding: "100px 8%",
          background: "#f5f1e8",
          color: "#273b35",
          textAlign: "center",
          borderTop: "1px solid rgba(177,138,85,0.25)",
        }}
      >
        <div style={{ maxWidth: "850px", margin: "0 auto" }}>
          <div
            style={{
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              border: "2px solid #b18a55",
              margin: "0 auto 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8b795e",
              fontSize: "14px",
            }}
          >
            الصورة الشخصية لاحقًا
          </div>

          <p style={{ color: "#b18a55", letterSpacing: "2px" }}>
            عن المؤسس
          </p>

          <h2 style={{ fontSize: "36px", margin: "15px 0" }}>
            حمزة الفندي
          </h2>

          <p style={{ color: "#8b795e", marginBottom: "35px" }}>
            كاتب وباحث ومؤسس منصة مَدار
          </p>

          <blockquote
            style={{
              fontSize: "23px",
              lineHeight: "1.9",
              margin: "0 auto 35px",
              color: "#273b35",
            }}
          >
            ليست الحقيقة ما نألفه، ولا يصبح الرأي حقيقة لمجرد أننا نؤمن به.
          </blockquote>

          <p style={{ lineHeight: "2.2", marginBottom: "18px" }}>
            أؤمن بأن المعرفة لا تبدأ حين نمتلك الإجابات، بل حين نمتلك الشجاعة
            لنسائلها. وأن العقل لا يبلغ نضجه بتكرار ما يعرف، وإنما بقدرته على
            مراجعة ما يظن أنه يعرف.
          </p>

          <p style={{ lineHeight: "2.2", marginBottom: "18px" }}>
            لا أرى في الاختلاف خصومةً بالضرورة، ولا في السؤال اعتراضًا دائمًا؛
            فقد يكون الاختلاف نافذةً نطل منها على ما لم نره، وقد يكون السؤال
            أكثر صدقًا من إجابة متعجلة.
          </p>

          <p style={{ lineHeight: "2.2", marginBottom: "30px" }}>
            ومن هذه الرؤية جاءت مَدار: مساحة لا تبحث عن عقل يكرر الأفكار، بل
            عن عقول تحاورها، وتختبرها، وتمنحها فرصة للنمو والتجدد.
          </p>

          <p style={{ color: "#b18a55", fontSize: "20px" }}>
            فالفكرة لا تنتهي عند صاحبها.
          </p>
        </div>
      </section>
      <footer className="footer">
        <Link href="/" className="footer-brand">مَدار.</Link>
        <p>مساحة للفكر والحوار والمعرفة</p>
        <span>© 2026 مَدار — جميع الحقوق محفوظة</span>
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        .madar {
          --green: #273b35;
          --gold: #b18a55;
          --cream: #f5f0e6;
          --paper: #fbf8f1;
          --muted: #77766f;
          background: var(--cream);
          color: var(--green);
          overflow: hidden;
        }

        .header {
          width: min(1280px, 92%);
          min-height: 100px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          border-bottom: 1px solid #e5ddcf;
        }

        .brand {
          text-decoration: none;
          color: var(--green);
          display: flex;
          flex-direction: column;
          line-height: 1.2;
        }

        .brand-symbol {
          font-size: 35px;
          font-weight: 800;
          letter-spacing: -2px;
        }

        .brand-symbol span {
          color: var(--gold);
        }

        .brand small {
          font-size: 11px;
          color: var(--muted);
        }

        .navigation {
          display: flex;
          gap: 28px;
          align-items: center;
        }

        .navigation a {
          text-decoration: none;
          color: var(--green);
          font-size: 14px;
          font-weight: 600;
          transition: color .2s;
        }

        .navigation a:hover {
          color: var(--gold);
        }

        .login-button {
          text-decoration: none;
          background: var(--green);
          color: white;
          padding: 12px 22px;
          border-radius: 6px;
          font-size: 14px;
          white-space: nowrap;
        }

        .login-button span {
          color: #d6ae6b;
          margin-right: 8px;
        }

        .hero {
          min-height: 610px;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          align-items: center;
          gap: 35px;
          width: min(1280px, 92%);
          margin: auto;
          padding: 55px 0 65px;
        }

        .hero-content {
          padding: 20px 0;
        }

        .eyebrow, .section-kicker {
          color: var(--gold);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: .5px;
        }

        .gold-line {
          display: inline-block;
          width: 34px;
          height: 1px;
          background: var(--gold);
          vertical-align: middle;
          margin-left: 10px;
        }

        .hero h1 {
          font-size: clamp(36px, 4.3vw, 59px);
          line-height: 1.55;
          font-weight: 800;
          margin: 23px 0;
          letter-spacing: -1.5px;
        }

        .hero h1 span {
          color: var(--gold);
        }

        .hero-description {
          max-width: 530px;
          color: var(--muted);
          font-size: 17px;
          line-height: 2.1;
          margin-bottom: 30px;
        }

        .hero-actions {
          display: flex;
          gap: 13px;
          flex-wrap: wrap;
        }

        .primary-button, .secondary-button, .light-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 14px 23px;
          text-decoration: none;
          font-weight: 700;
          border-radius: 5px;
          transition: .25s;
        }

        .primary-button {
          background: var(--green);
          color: white;
        }

        .primary-button:hover {
          background: #3b574e;
          transform: translateY(-3px);
        }

        .secondary-button {
          color: var(--green);
          border: 1px solid var(--gold);
        }

        .secondary-button:hover {
          background: #eee4d3;
        }

        .hero-note {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-top: 43px;
          font-size: 12px;
          color: var(--muted);
        }

        .hero-note i {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold);
        }

        .hero-art {
          position: relative;
          min-height: 440px;
          display: grid;
          place-items: center;
          isolation: isolate;
        }

        .art-glow {
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          background: radial-gradient(circle, #dfc99d55, transparent 70%);
          z-index: -1;
        }

        .orbit {
          position: absolute;
          width: 330px;
          height: 330px;
          border: 1px solid #b18a5580;
          border-radius: 50%;
        }

        .orbit-one {
          transform: rotate(30deg) scaleX(1.35);
        }

        .orbit-two {
          transform: rotate(-45deg) scaleX(1.35);
        }

        .orbit-three {
          width: 255px;
          height: 255px;
          border-style: dashed;
          opacity: .7;
        }

        .orbit-center {
          width: 170px;
          height: 170px;
          border-radius: 50%;
          background: var(--green);
          color: #f5f0e6;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 20px 55px #273b3530;
          border: 7px double #b18a5570;
          z-index: 2;
        }

        .center-star {
          font-size: 27px;
          color: #d8b574;
        }

        .orbit-center strong {
          font-size: 31px;
        }

        .orbit-center small {
          color: #d7c5a3;
          font-size: 11px;
        }

        .orbit-dot {
          position: absolute;
          width: 13px;
          height: 13px;
          background: var(--gold);
          border: 3px solid var(--cream);
          border-radius: 50%;
          box-shadow: 0 0 0 1px var(--gold);
        }

        .dot-one { top: 17%; right: 24%; }
        .dot-two { bottom: 18%; left: 20%; }
        .dot-three { top: 48%; left: 9%; }

        .art-caption {
          position: absolute;
          bottom: 0;
          width: 100%;
          display: flex;
          justify-content: space-between;
          color: #9a8b73;
          font-size: 11px;
        }

        .intro-strip {
          background: var(--green);
          color: white;
          padding: 43px max(5%, calc((100% - 1180px) / 2));
          display: flex;
          align-items: center;
          gap: 30px;
          position: relative;
        }

        .intro-mark {
          font-size: 55px;
          color: var(--gold);
          border-left: 1px solid #b18a5560;
          padding-left: 30px;
          font-weight: 800;
        }

        .intro-strip h2 {
          font-size: 27px;
          margin: 5px 0;
        }

        .intro-strip p {
          color: #e2dfd4;
          margin: 0;
        }

        .intro-decoration {
          font-size: 90px;
          color: #b18a5550;
          margin-right: auto;
        }

        .sections {
          width: min(1180px, 90%);
          margin: 100px auto;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 25px;
          margin-bottom: 35px;
        }

        .section-heading h2, .articles h2 {
          font-size: 34px;
          margin: 8px 0;
        }

        .section-heading p {
          max-width: 340px;
          color: var(--muted);
        }

        .section-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }

        .section-card {
          text-decoration: none;
          color: var(--green);
          background: var(--paper);
          padding: 26px 23px;
          min-height: 220px;
          border: 1px solid #e9e1d3;
          border-radius: 8px;
          transition: .3s;
          box-shadow: 0 5px 20px #493b2010;
        }

        .section-card:hover {
          transform: translateY(-7px);
          border-color: var(--gold);
          box-shadow: 0 15px 35px #493b2017;
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-number {
          color: #a69a85;
          font-size: 12px;
        }

        .card-icon {
          font-size: 34px;
          color: var(--gold);
        }

        .section-card h3 {
          font-size: 21px;
          margin: 19px 0 5px;
        }

        .section-card p {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
        }

        .card-arrow {
          display: block;
          color: var(--gold);
          font-size: 22px;
          margin-top: 10px;
        }

        .dialogue-section {
          background: #e9e0d0;
          padding: 70px 9%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          overflow: hidden;
        }

        .dialogue-content {
          max-width: 670px;
        }

        .dialogue-content h2 {
          font-size: clamp(30px, 4vw, 44px);
          line-height: 1.6;
          margin: 15px 0;
        }

        .dialogue-content h2 span {
          color: var(--gold);
        }

        .dialogue-content p {
          color: var(--muted);
          line-height: 2;
          max-width: 550px;
        }

        .light-button {
          margin-top: 15px;
          background: var(--green);
          color: white;
        }

        .dialogue-symbol {
          font-size: 240px;
          font-weight: 800;
          color: #b18a5525;
          line-height: 1;
        }

        .articles {
          width: min(900px, 90%);
          margin: 100px auto;
          text-align: center;
        }

        .articles p {
          color: var(--muted);
          font-size: 17px;
          line-height: 2;
        }

        .community {
          text-align: center;
          background: var(--green);
          color: white;
          padding: 75px 20px;
        }

        .community-symbol {
          font-size: 50px;
          color: var(--gold);
        }

        .community h2 {
          font-size: 36px;
          margin: 10px;
        }

        .community p {
          color: #dedbd1;
          margin: 10px auto 25px;
          max-width: 540px;
          line-height: 2;
        }

        .footer {
          padding: 35px 5%;
          text-align: center;
          color: var(--muted);
        }

        .footer-brand {
          font-size: 29px;
          font-weight: 800;
          color: var(--green);
          text-decoration: none;
        }

        .footer p {
          margin: 3px;
        }

        .footer span {
          font-size: 12px;
        }

        @media (max-width: 900px) {
          .navigation {
            gap: 13px;
          }

          .navigation a {
            font-size: 12px;
          }

          .hero {
            grid-template-columns: 1fr 1fr;
          }

          .section-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 650px) {
          .header {
            min-height: auto;
            padding: 18px 0;
            flex-wrap: wrap;
          }

          .navigation {
            order: 3;
            width: 100%;
            overflow-x: auto;
            padding: 12px 0 3px;
          }

          .navigation a {
            white-space: nowrap;
          }

          .brand-symbol {
            font-size: 29px;
          }

          .login-button {
            padding: 10px 13px;
            font-size: 12px;
          }

          .hero {
            grid-template-columns: 1fr;
            padding-top: 35px;
            gap: 5px;
          }

          .hero h1 {
            font-size: 37px;
          }

          .hero-description {
            font-size: 15px;
          }

          .hero-art {
            min-height: 350px;
          }

          .orbit {
            width: 250px;
            height: 250px;
          }

          .orbit-three {
            width: 195px;
            height: 195px;
          }

          .orbit-center {
            width: 140px;
            height: 140px;
          }

          .intro-strip {
            padding: 30px 6%;
            gap: 15px;
          }

          .intro-mark {
            font-size: 35px;
            padding-left: 15px;
          }

          .intro-strip h2 {
            font-size: 21px;
          }

          .intro-strip p {
            font-size: 13px;
          }

          .intro-decoration {
            display: none;
          }

          .sections {
            margin: 65px auto;
          }

          .section-heading {
            display: block;
          }

          .section-heading h2 {
            font-size: 27px;
          }

          .section-grid {
            grid-template-columns: 1fr;
          }

          .section-card {
            min-height: 190px;
          }

          .dialogue-section {
            padding: 55px 7%;
          }

          .dialogue-symbol {
            display: none;
          }

          .dialogue-content h2 {
            font-size: 29px;
          }

          .articles {
            margin: 65px auto;
          }

          .articles h2 {
            font-size: 28px;
          }

          .community h2 {
            font-size: 29px;
          }
        }
      `}</style>
    </main>
  );
}
