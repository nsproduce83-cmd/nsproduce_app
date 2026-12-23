import type { Metadata } from "next";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import PushNotificationToggle from "@/components/PushNotificationToggle";
import { formatDateJST } from "@/libs/date";
import {
  getNewsList,
  getCategories,
  getCategoryName,
  getServerAuthUser,
} from "@/libs/client";

export const metadata: Metadata = {
  title: "NEWS",
  description: "NSproduceからのお知らせ・最新情報一覧です。",
  alternates: {
    canonical: "/news",
  },
  openGraph: {
    url: "/news",
  },
};

type Props = {
  searchParams: Promise<{ page?: string; category?: string }>;
};

export default async function NewsPage({ searchParams }: Props) {
  const { page, category } = await searchParams;
  const parsedPage = Number(page);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  // ログイン状態とカテゴリー一覧を並列取得
  const [user, categories] = await Promise.all([
    getServerAuthUser(),
    getCategories(),
  ]);
  const isLoggedIn = !!user;

  const parsedCategoryId = Number(category);
  const activeCategory =
    Number.isInteger(parsedCategoryId) && parsedCategoryId > 0
      ? categories.find((c) => c.id === parsedCategoryId) ?? null
      : null;

  const newsData = await getNewsList({
    limit: 10,
    page: currentPage,
    sort: "-publishedAt",
    categoryId: activeCategory?.id,
  });
  const newsList = newsData.contents;

  return (
    <main className="p-news-page">
      {/* 1. 下層ページ共通ヘッダー */}
      <div className="p-page-head">
        <div className="p-page-head__bg" aria-hidden="true" />
        <div className="p-page-head__bg-svg" aria-hidden="true">
          <svg viewBox="0 0 760 180" fill="none">
            <text
              x="100%"
              y="152"
              textAnchor="end"
              className="p-page-head__stroke-text"
            >
              NEWS
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">NEWS</span>
            <h1 className="p-page-head__title">お知らせ</h1>
          </div>
        </div>
      </div>

      {/* 2. お知らせ一覧リスト */}
      <section className="p-news-page__section">
        <div className="p-news-page__inner">
          <PushNotificationToggle variant="bar" />

          {categories.length > 0 && (
            <nav
              className="p-news-page__cats"
              aria-label="お知らせカテゴリー絞り込み"
            >
              <Link
                href="/news"
                className={`p-news-page__cat-btn ${
                  !activeCategory ? "is-active" : ""
                }`}
                aria-current={!activeCategory ? "page" : undefined}
              >
                すべて
              </Link>
              {categories.map((cat) => {
                const isActive = activeCategory?.id === cat.id;
                return (
                  <Link
                    key={cat.id}
                    href={`/news?category=${cat.id}`}
                    className={`p-news-page__cat-btn ${
                      isActive ? "is-active" : ""
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </nav>
          )}

          {newsList.length > 0 ? (
            <>
            <ul className="p-news-page__list">
              {newsList.map((item, index) => {
                const rawDate = item.publishedAt || item.createdAt;
                const isRestricted = item.membersOnly && !isLoggedIn;
                const href = isRestricted ? "/login" : `/news/${item.id}`;

                return (
                  <li
                    key={item.id}
                    className="p-news-page__item js-fade"
                    style={{ transitionDelay: `${(index % 5) * 0.08}s` }}
                  >
                    <Link href={href} className="p-news-page__link">
                      <div className="p-news-page__meta">
                        <time className="p-news-page__date" dateTime={rawDate}>
                          {formatDateJST(rawDate)}
                        </time>
                        <span className="p-news-page__cat">
                          {getCategoryName(item.category)}
                        </span>
                        {item.membersOnly && (
                          <span className="p-news-page__badge">会員限定</span>
                        )}
                      </div>
                      <h2 className="p-news-page__title">
                        {isRestricted
                          ? `${item.title}（ログインして閲覧）`
                          : item.title}
                      </h2>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Pagination
              basePath="/news"
              currentPage={newsData.currentPage}
              totalPages={newsData.totalPages}
              query={
                activeCategory
                  ? { category: String(activeCategory.id) }
                  : undefined
              }
            />
          </>
          ) : (
            <div className="p-works-page__empty">
              <p>
                {activeCategory
                  ? `「${activeCategory.name}」カテゴリーのお知らせは現在ありません。`
                  : "現在公開中のお知らせはありません。"}
              </p>
              {activeCategory && (
                <p style={{ marginTop: "16px" }}>
                  <Link href="/news" className="p-news-page__cat-btn">
                    すべてのお知らせを見る
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. 共通CTA */}
      <section className="p-cta">
        <div className="p-cta__inner js-fade">
          <span className="p-cta__en">CONTACT</span>
          <h2 className="p-cta__title">制作のご相談・お見積り</h2>
          <p className="p-cta__text">
            Webサイトの新規制作やリニューアル、CMS導入など、
            <br />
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
