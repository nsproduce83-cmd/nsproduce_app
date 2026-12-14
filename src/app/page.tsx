import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getWorksList, getNewsList } from "@/libs/client";

const BG_IMAGES = [
  { src: "/images/mv-bg-01.webp", alt: "WEBデザインパーツその1" },
  { src: "/images/mv-bg-02.webp", alt: "WEBデザインパーツその2" },
  { src: "/images/mv-bg-03.webp", alt: "WEBデザインパーツその3" },
];

const MV_IMAGES_COL1 = [
  { src: "/images/mv-site01.webp", alt: "架空WEBデザインパターンその1" },
  { src: "/images/mv-site02.webp", alt: "架空WEBデザインパターンその2" },
  { src: "/images/mv-site03.webp", alt: "架空WEBデザインパターンその3" },
  { src: "/images/mv-site04.webp", alt: "架空WEBデザインパターンその4" },
  { src: "/images/mv-site05.webp", alt: "架空WEBデザインパターンその5" },
];

const MV_IMAGES_COL2 = [
  { src: "/images/mv-site06.webp", alt: "架空WEBデザインパターンその6" },
  { src: "/images/mv-site07.webp", alt: "架空WEBデザインパターンその7" },
  { src: "/images/mv-site08.webp", alt: "架空WEBデザインパターンその8" },
  { src: "/images/mv-site09.webp", alt: "架空WEBデザインパターンその9" },
  { src: "/images/mv-site10.webp", alt: "架空WEBデザインパターンその10" },
];

export default async function Home() {
  // 本番環境（Vercel）のときだけメンテナンス画面を表示する
  /*if (process.env.NODE_ENV === "production") {
    return (
      <div className="p-maintenance">
        <div className="p-maintenance__inner">
          <div className="p-maintenance__logo">
            <Image
              src="/images/logo.svg"
              alt="NS PRODUCE"
              width={200}
              height={50}
              priority
            />
          </div>
          <p className="p-maintenance__en">MAINTENANCE</p>
          <h1 className="p-maintenance__title">現在サイトリニューアル中です</h1>
          <p className="p-maintenance__text">
            ただいま新サイトの公開に向けて準備を行っております。<br />
            公開まで今しばらくお待ちください。
          </p>
        </div>
      </div>
    );
  }*/

  // Supabaseでログイン状態を確認
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isLoggedIn = !!user;

  // works と news を並行して取得
  const [worksData, newsData] = await Promise.all([
    getWorksList({
      limit: 5,
      orders: "-publishedAt",
    }),
    getNewsList({
      limit: 3, // NEWS / UPDATE に出す件数
      orders: "-publishedAt",
      // ▼【パターンA】非ログイン時に会員限定記事を「非表示」にしたい場合はコメントを外す
      // filters: isLoggedIn ? undefined : "membersOnly[not_equals]true",
    }),
  ]);

  const works = worksData.contents;

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(
      d.getDate()
    ).padStart(2, "0")}`;
  };

  const combinedNews = [
    // ① news API のデータ整形
    ...newsData.contents.map((item) => {
      const rawDate = item.publishedAt || item.createdAt;
      const isRestricted = item.membersOnly && !isLoggedIn;
      return {
        id: `news-${item.id}`,
        rawDate,
        date: formatDate(rawDate),
        category: item.category?.name || "NEWS",
        title: isRestricted
          ? `【会員限定】${item.title}（ログインして閲覧）`
          : item.title,
        href: isRestricted ? "/login" : `/news/${item.id}`,
      };
    }),
    // ② works API のデータ整形（ログイン状態で表示を変える）
    ...worksData.contents.map((work) => {
      const rawDate = work.publishedAt || work.createdAt;
      return {
        id: `works-${work.id}`,
        rawDate,
        date: formatDate(rawDate),
        category: "WORKS",
        title: isLoggedIn
          ? `制作実績「${work.title}」を公開しました。`
          : "会員限定の制作実績を公開しました。（ログインして閲覧）",
        href: isLoggedIn ? `/works/${work.id}` : "/login",
      };
    }),
  ]
  // 新しい日付順に並び替え
  .sort((a, b) => new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime())
  // メインビジュアルに表示する件数に絞る（例：最新3件）
  .slice(0, 3);

  return (
    <main className="p-top">
      {/* 1. メインビジュアル ＋ 更新履歴 */}
      <section className="p-mv">

        <div className="p-mv__bg-slider" aria-hidden="true">
          {BG_IMAGES.map((slide, index) => (
            <div key={`bg-${index}`} className="p-mv__bg-slide">
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="100vw"
                quality={index === 0 ? 65 : 75}
                priority={index === 0}
                fetchPriority={index === 0 ? "high" : "low"}
                loading={index === 0 ? undefined : "lazy"}
                className="p-mv__bg-img"
              />
            </div>
          ))}
        </div>

        <div className="p-mv__inner">
          {/* 左側：テキストと更新履歴（前面に配置） */}
          <div className="p-mv__main">
            <div className="p-mv__content">
              <p className="p-mv__en">WEB PRODUCTION &amp; CMS DEVELOPMENT</p>
              <h1 className="p-mv__title">
                あなたの「伝えたい」を、<br />
                ホームページで実現しませんか？
              </h1>
              <p className="p-mv__text">
                NSproduceは、設計からデザイン・CMS構築まで<br className="sp" />一貫してサポートします。
              </p>
            </div>

            <div className="p-mv__news">
              <p className="p-mv__news-label">NEWS / UPDATE</p>
              <ul className="p-mv__news-list">
                {combinedNews.map((item) => (
                  <li key={item.id} className="p-mv__news-item">
                    <div className="p-mv__news-meta">
                      <time
                        className="p-mv__news-date"
                        dateTime={item.date.replace(/\./g, "-")}
                      >
                        {item.date}
                      </time>

                      {/* カテゴリーバッジ（不要なら削除OK） */}
                      <span className="p-mv__news-category">{item.category}</span>
                    </div>

                    {item.href ? (
                      <Link href={item.href} className="p-mv__news-link">
                        {item.title}
                      </Link>
                    ) : (
                      <span className="p-mv__news-title">{item.title}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* 右側：2列の無限スクロールタイル */}
          <div className="p-mv__visual" aria-hidden="true">
            {/* 1列目（上方向へスクロール） */}
            <div className="p-mv__track p-mv__track--up">
              {[...MV_IMAGES_COL1, ...MV_IMAGES_COL1].map((img, index) => (
                <div key={`col1-${index}`} className="p-mv__tile">
                  <div className="p-mv__tile-inner">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      width={400}
                      height={500}
                      sizes="(max-width: 768px) 45vw, 300px"
                      loading={index < 2 ? "eager" : "lazy"}
                      fetchPriority="low"
                      className="p-mv__tile-img"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 2列目（下方向へスクロール） */}
            <div className="p-mv__track p-mv__track--down">
              {[...MV_IMAGES_COL2, ...MV_IMAGES_COL2].map((img, index) => (
                <div key={`col2-${index}`} className="p-mv__tile">
                  <div className="p-mv__tile-inner">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      width={400}
                      height={500}
                      sizes="(max-width: 768px) 45vw, 300px"
                      loading={index < 2 ? "eager" : "lazy"}
                      fetchPriority="low"
                      className="p-mv__tile-img"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 実績紹介（WORKS） */}
      <section className="p-works">
        <div className="p-works__inner">
          {/* 見出し：ふわっと表示 */}
          <div className="p-works__head js-fade">
            <p className="p-works__en"><span>WORKS</span></p>
            <h2 className="p-works__title">制作実績</h2>
          </div>

          {isLoggedIn ? (
            <>
              {/* ▼ ログイン時：実績カードを時間差（スタッガー）で表示 */}
              <ul className="p-works__list">
                {works.slice(0, 3).map((work, index) => (
                  <li
                    key={work.id}
                    className="p-works__item js-fade"
                    style={{ transitionDelay: `${index * 0.15}s` }}
                  >
                    <Link href={`/works/${work.id}`} className="p-works__link">
                      {work.image && (
                        <div className="p-works__thumb">
                          <Image
                            src={work.image.url}
                            alt={work.title}
                            width={work.image.width || 800}
                            height={work.image.height || 600}
                          />
                        </div>
                      )}

                      <div className="p-works__body">
                        {work.category && (
                          <span className="p-works__cat">
                            {Array.isArray(work.category)
                              ? work.category.join(" / ")
                              : work.category}
                          </span>
                        )}
                        <h3 className="p-works__name">{work.title}</h3>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>

              {/* 実績一覧ページへの動線 */}
              <div className="p-works__more js-fade">
                <Link href="/works" className="c-btn">
                  実績一覧を見る
                </Link>
              </div>
            </>
          ) : (
            /* ▼ 非ログイン時：ログイン・新規登録への誘導ブロック */
            <div className="p-works__gate js-fade">
              <div className="p-works__gate-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <p className="p-works__gate-text">
                制作実績は会員限定で公開しております。
                <br />
                閲覧をご希望の方は、ログインまたは無料会員登録をお願いいたします。
              </p>
              <div className="p-works__gate-actions">
                <Link href="/login" className="c-btn">
                  ログイン／新規登録はこちら
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. お問い合わせCTA */}
      <section className="p-cta">
        <div className="p-cta__inner">
          <span className="p-cta__en">CONTACT</span>
          <h2 className="p-cta__title">制作のご相談・お見積り</h2>
          <p className="p-cta__text">
            Webサイトの新規制作やリニューアル、CMS導入など、<br />
            お気軽にご相談ください。
          </p>
          <div className="p-cta__btn">
            <Link href="/contact" className="c-btn c-btn--primary">
              お問い合わせはこちら
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
