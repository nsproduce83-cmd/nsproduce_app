import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import PushNotificationToggle from "@/components/PushNotificationToggle";
import { getWorksList, getMediaObject, getServerAuthUser } from "@/libs/client";

export const metadata: Metadata = {
  title: "WORKS",
  description: "NSproduceのこれまでのWebサイト制作・開発実績をご紹介します。",
  robots: {
    index: false,
    follow: false,
  },
};

type Props = {
  searchParams: Promise<{ page?: string }>;
};

export default async function WorksPage({ searchParams }: Props) {
  const { page } = await searchParams;
  const parsedPage = Number(page);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  // 1. Supabaseでログイン状態を確認（未ログイン時は通信せず即時判定）
  const user = await getServerAuthUser();
  const isLoggedIn = !!user;

  // 2. ログイン時のみ Payload CMS から実績一覧を取得（非ログイン時は通信せずデータ保護）
  const worksData = isLoggedIn
    ? await getWorksList({
        limit: 12,
        page: currentPage,
        sort: "-publishedAt",
      })
    : { contents: [], totalCount: 0, totalPages: 1, currentPage: 1 };

  const works = worksData.contents;

  return (
    <main className="p-works-page">
      {/* 1. 下層ページ共通ヘッダー（WORKSバージョン） */}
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
              WORKS
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">WORKS</span>
            <h1 className="p-page-head__title">制作実績</h1>
          </div>
        </div>
      </div>

      {/* 2. 実績一覧 または 会員限定ロック表示 */}
      <section className="p-works-page__section">
        <div className="p-works-page__inner">
          {isLoggedIn && <PushNotificationToggle variant="bar" />}
          {isLoggedIn ? (
            works.length > 0 ? (
              <>
              <ul className="p-works__list">
                {works.map((work, index) => {
                  const image = getMediaObject(work.image);
                  return (
                    <li
                      key={work.id}
                      className="p-works__item js-fade"
                      style={{ transitionDelay: `${(index % 3) * 0.15}s` }}
                    >
                      <Link href={`/works/${work.id}`} className="p-works__link">
                        <div className="p-works__thumb">
                          <Image
                            src={image?.url || "/images/noimage.webp"}
                            alt={image?.alt || work.title}
                            width={image?.width || 800}
                            height={image?.height || 600}
                          />
                        </div>

                        <div className="p-works__body">
                          {work.category && work.category.length > 0 && (
                            <span className="p-works__cat">
                              {work.category.join(" / ")}
                            </span>
                          )}
                          <h2 className="p-works__name">{work.title}</h2>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Pagination
                basePath="/works"
                currentPage={worksData.currentPage}
                totalPages={worksData.totalPages}
              />
            </>
            ) : (
              <p className="p-works-page__empty">
                現在公開中の制作実績はありません。
              </p>
            )
          ) : (
            /* ▼ 非ログイン時：トップページと同じ会員限定ロックボックス */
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
              <p className="p-works__gate-title">MEMBERS ONLY</p>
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
