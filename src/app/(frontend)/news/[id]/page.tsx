import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  LinkJSXConverter,
  RichText,
  type JSXConvertersFunction,
} from "@payloadcms/richtext-lexical/react";
import { getNewsDetail, getCategoryName, getServerAuthUser } from "@/libs/client";
import { formatDateJST } from "@/libs/date";
import ShareButtons from "@/components/ShareButtons";
import ArticleLightbox from "@/components/ArticleLightbox";
import NewsLikeButton from "@/components/NewsLikeButton";

const newsRichTextConverters: JSXConvertersFunction = ({
  defaultConverters,
}) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const relationTo = linkNode.fields.doc?.relationTo;
      const value = linkNode.fields.doc?.value;
      const id =
        typeof value === "object" && value !== null && "id" in value
          ? value.id
          : value;
      if (!id) return "/";
      if (relationTo === "news") return `/news/${id}`;
      if (relationTo === "works") return `/works/${id}`;
      return "/";
    },
  }),
  paragraph: (args) => {
    const hasUploadChild = args.node.children?.some(
      (child) => child.type === "upload"
    );
    if (hasUploadChild) {
      return <>{args.nodesToJSX({ nodes: args.node.children })}</>;
    }
    return typeof defaultConverters.paragraph === "function"
      ? defaultConverters.paragraph(args)
      : null;
  },
  upload: (args) => {
    const rendered =
      typeof defaultConverters.upload === "function"
        ? defaultConverters.upload(args)
        : null;
    if (!rendered) return null;

    const uploadValue = args.node?.value;
    const isImage =
      typeof uploadValue === "object" &&
      uploadValue !== null &&
      "mimeType" in uploadValue &&
      typeof uploadValue.mimeType === "string" &&
      uploadValue.mimeType.startsWith("image/");

    return isImage ? <figure>{rendered}</figure> : rendered;
  },
});

type OgImage = {
  url: string;
  width: number;
  height: number;
  alt: string;
};

function extractFirstImageFromLexical(
  node: unknown,
  fallbackAlt: string
): OgImage | null {
  if (!node || typeof node !== "object") return null;
  const record = node as Record<string, unknown>;

  if (record.type === "upload" && record.value && typeof record.value === "object") {
    const media = record.value as Record<string, unknown>;
    const isImage =
      typeof media.mimeType === "string" && media.mimeType.startsWith("image/");

    if (isImage) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
      const bucket = process.env.S3_BUCKET;
      const filename = typeof media.filename === "string" ? media.filename : "";
      const directUrl =
        supabaseUrl && bucket && filename
          ? `${supabaseUrl}/storage/v1/object/public/${bucket}/${encodeURIComponent(filename)}`
          : typeof media.url === "string"
            ? media.url
            : "";

      if (directUrl) {
        return {
          url: directUrl,
          width:
            typeof media.width === "number" && media.width > 0
              ? media.width
              : 1200,
          height:
            typeof media.height === "number" && media.height > 0
              ? media.height
              : 630,
          alt:
            typeof media.alt === "string" && media.alt.trim()
              ? media.alt
              : fallbackAlt,
        };
      }
    }
  }

  if (record.root && typeof record.root === "object") {
    const found = extractFirstImageFromLexical(record.root, fallbackAlt);
    if (found) return found;
  }

  if (Array.isArray(record.children)) {
    for (const child of record.children) {
      const found = extractFirstImageFromLexical(child, fallbackAlt);
      if (found) return found;
    }
  }

  return null;
}

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const news = await getNewsDetail(id);
    const user = await getServerAuthUser();

    if (news.membersOnly && !user) {
      return { 
        title: "会員限定のお知らせ | NEWS",
        robots: {
          index: false,
          follow: false,
        },
      };
    }
    const pageTitle = `${news.title} | NSproduce`;
    const pageDesc = `${news.title} - NSproduceからのお知らせ・最新情報です。`;
    const defaultOgImage: OgImage = {
      url: "/images/ogp.jpg",
      width: 1376,
      height: 768,
      alt: news.title,
    };
    const ogImage = !news.membersOnly
      ? (extractFirstImageFromLexical(news.content, news.title) ?? defaultOgImage)
      : defaultOgImage;

    return {
      title: `${news.title} | NEWS`,
      description: pageDesc,
      alternates: {
        canonical: `/news/${news.id}`,
      },
      openGraph: {
        title: pageTitle,
        description: pageDesc,
        url: `https://www.nsproduce.com/news/${news.id}`,
        siteName: "NSproduce｜フリーランスのWEB制作・CMS構築",
        locale: "ja_JP",
        type: "article",
        images: [ogImage],
      },
      twitter: {
        card: "summary_large_image",
        title: pageTitle,
        description: pageDesc,
        images: [ogImage.url],
      },
    };
  } catch {
    return { title: "お知らせ詳細" };
  }
}

export default async function NewsDetailPage({ params }: Props) {
  const { id } = await params;

  let news;
  try {
    news = await getNewsDetail(id);
  } catch {
    notFound();
  }

  const user = await getServerAuthUser();
  const isLoggedIn = !!user;

  // 会員限定記事かつ未ログインの場合はロック画面を表示
  if (news.membersOnly && !isLoggedIn) {
    return (
      <main className="p-news-detail">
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

        <section className="p-news-page__section">
          <div className="p-news-page__inner">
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
                こちらのお知らせは会員限定で公開しております。
                <br />
                閲覧をご希望の方は、ログインまたは会員登録をお願いいたします。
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

  const rawDate = news.publishedAt || news.createdAt;

  return (
    <main className="p-news-detail">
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
            <span className="p-page-head__en">NEWS DETAIL</span>
            <h1 className="p-page-head__title">{news.title}</h1>
          </div>
        </div>
      </div>

      {/* 2. お知らせ本文 */}
      <article className="p-work-detail__article">
        <div className="p-work-detail__inner js-fade">
          <div className="p-work-detail__meta">
            <time className="p-news-page__date" dateTime={rawDate}>
              {formatDateJST(rawDate)}
            </time>
            {typeof news.category === "object" && news.category !== null ? (
              <Link
                href={`/news?category=${news.category.id}`}
                className="p-work-detail__cat is-link"
              >
                {getCategoryName(news.category)}
              </Link>
            ) : (
              <span className="p-work-detail__cat">
                {getCategoryName(news.category)}
              </span>
            )}
          </div>

          {news.content && (
            <ArticleLightbox>
              <div className="p-work-detail__body">
                <RichText data={news.content} converters={newsRichTextConverters} />
              </div>
            </ArticleLightbox>
          )}

          <NewsLikeButton
            newsId={news.id}
            initialLikes={typeof news.likes === "number" ? news.likes : 0}
          />

          {!news.membersOnly && (
            <ShareButtons
              url={`https://www.nsproduce.com/news/${news.id}`}
              title={`${news.title} | NSproduce`}
              articleId={news.id}
              articleTitle={news.title}
            />
          )}

          <div className="p-work-detail__back">
            <Link href="/news" className="p-work-detail__back-link">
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
              <span>お知らせ一覧に戻る</span>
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
