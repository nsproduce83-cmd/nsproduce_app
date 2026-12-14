import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getWorkDetail } from "@/libs/client";

type Props = {
  params: Promise<{ id: string }>;
};

// ログイン状態取得用ヘルパー
async function getAuthUser() {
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
  return user;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getAuthUser();
  if (!user) {
    return {
      title: "会員限定コンテンツ | WORKS",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const { id } = await params;
  try {
    const work = await getWorkDetail(id);
    return {
      title: `${work.title} | WORKS`,
    };
  } catch {
    return {
      title: "制作実績詳細",
    };
  }
}

export default async function WorkDetailPage({ params }: Props) {
  const user = await getAuthUser();
  const isLoggedIn = !!user;

  // 非ログイン時はデータを取得せずロック画面を表示
  if (!isLoggedIn) {
    return (
      <main className="p-work-detail">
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

        <section className="p-works-page__section">
          <div className="p-works-page__inner">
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
          </div>
        </section>
      </main>
    );
  }

  const { id } = await params;

  let work;
  try {
    work = await getWorkDetail(id);
  } catch {
    notFound();
  }

  // detail（繰り返しフィールド）を安全に配列として取り出す
  const detailList =
    "detail" in work && Array.isArray(work.detail) ? work.detail : [];

  return (
    <main className="p-work-detail">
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
              WORKS
            </text>
          </svg>
        </div>

        <div className="p-page-head__inner">
          <div className="p-page-head__text">
            <span className="p-page-head__en">WORKS DETAIL</span>
            <h1 className="p-page-head__title">{work.title}</h1>
          </div>
        </div>
      </div>

      {/* 2. 実績詳細コンテンツ */}
      <article className="p-work-detail__article">
        <div className="p-work-detail__inner js-fade">
          {/* カテゴリー（category） */}
          <div className="p-work-detail__meta">
            {work.category && (
              <span className="p-work-detail__cat">
                {Array.isArray(work.category)
                  ? work.category.join(" / ")
                  : work.category}
              </span>
            )}
          </div>

          {/* 画像（image） */}
          {work.image && (
            <div className="p-work-detail__thumb">
              <Image
                src={work.image.url}
                alt={work.title}
                width={work.image.width || 1200}
                height={work.image.height || 800}
                priority
              />
            </div>
          )}

          {/* 内容（body：テキストエリアの改行を保持して表示） */}
          {"body" in work && typeof work.body === "string" && work.body && (
            <div className="p-work-detail__desc">
              <p style={{ whiteSpace: "pre-wrap" }}>{work.body}</p>
            </div>
          )}

          {/* 詳細（detail：繰り返しフィールド） */}
          {detailList.length > 0 && (
            <dl className="p-about__dl" style={{ marginTop: "48px" }}>
              {detailList.map((item: Record<string, unknown>, index: number) => {
                // ▼ カスタムフィールド内の実際のフィールドID（例: title / text 等）に合わせて自動取得
                const values = Object.entries(item)
                  .filter(([key]) => key !== "fieldId")
                  .map(([, val]) => String(val ?? ""));
                const label = values[0] || "";
                const text = values[1] || "";

                return (
                  <div key={index} className="p-about__dl-row">
                    <dt className="p-about__dt">{label}</dt>
                    <dd className="p-about__dd" style={{ whiteSpace: "pre-wrap" }}>
                      {text}
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}

          {/* URL（link） */}
          {"link" in work && typeof work.link === "string" && work.link && (
            <div className="p-work-detail__site-link">
              <a
                href={work.link}
                target="_blank"
                rel="noopener noreferrer"
                className="c-btn"
              >
                実際のサイトを見る
              </a>
            </div>
          )}

          <div className="p-work-detail__back">
            <Link href="/works" className="p-work-detail__back-link">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
              <span>制作実績一覧に戻る</span>
            </Link>
          </div>
        </div>
      </article>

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
