import React from "react";
import Link from "next/link";
import type { Payload } from "payload";
import { SiteGrowthBoard } from "./SiteGrowthBoard";
import { AdminDashboardTabs } from "./AdminDashboardTabs";

type Props = {
  payload: Payload;
};

const jstKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const jstDateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatJSTDateTime(raw: string | Date): string {
  const d = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(d.getTime())) return "—";
  return jstDateTimeFormatter.format(d);
}

function toJSTDateKey(date: Date): string {
  return jstKeyFormatter.format(date); // YYYY-MM-DD
}

function getLast7DaysJST(): { key: string; label: string }[] {
  const days: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = toJSTDateKey(d);
    const [, m, day] = key.split("-");
    days.push({ key, label: `${Number(m)}/${Number(day)}` });
  }
  return days;
}

export const AdminDashboard: React.FC<Props> = async ({ payload }) => {
  const sevenDays = getLast7DaysJST();
  const sevenDaysAgoISO = new Date(
    Date.now() - 8 * 24 * 60 * 60 * 1000
  ).toISOString();

  const [
    totalPvRes,
    recentEventsRes,
    allShareEventsRes,
    articlePvEventsRes,
    unreadInquiriesRes,
    publishedNewsRes,
    draftNewsRes,
    publishedWorksRes,
    draftWorksRes,
    pushSubsRes,
    totalInquiriesRes,
    recentNewsDocsRes,
    recentWorksDocsRes,
    estimatePvRes,
    estimateEventsRes,
    recentInquiriesRes,
    recentPushSubsRes,
  ] = await Promise.all([
    payload.count({
      collection: "analytics-events",
      where: { eventType: { equals: "pageview" } },
      overrideAccess: true,
    }),
    payload.find({
      collection: "analytics-events",
      where: {
        and: [
          { eventType: { equals: "pageview" } },
          { createdAt: { greater_than_equal: sevenDaysAgoISO } },
        ],
      },
      limit: 5000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "analytics-events",
      where: {
        eventType: {
          in: ["share_x", "share_fb", "share_line", "share_copy"],
        },
      },
      limit: 5000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "analytics-events",
      where: {
        and: [
          { eventType: { equals: "pageview" } },
          { articleType: { in: ["news", "works"] } },
        ],
      },
      limit: 5000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "inquiries",
      where: { status: { equals: "new" } },
      sort: "-createdAt",
      limit: 3,
      depth: 0,
      overrideAccess: true,
    }),
    payload.count({
      collection: "news",
      where: { _status: { equals: "published" } },
      overrideAccess: true,
    }),
    payload.count({
      collection: "news",
      where: { _status: { equals: "draft" } },
      overrideAccess: true,
    }),
    payload.count({
      collection: "works",
      where: { _status: { equals: "published" } },
      overrideAccess: true,
    }),
    payload.count({
      collection: "works",
      where: { _status: { equals: "draft" } },
      overrideAccess: true,
    }),
    payload.count({
      collection: "push-subscriptions",
      overrideAccess: true,
    }),
    payload.count({
      collection: "inquiries",
      overrideAccess: true,
    }),
    payload.find({
      collection: "news",
      where: { _status: { equals: "published" } },
      sort: "-updatedAt",
      limit: 200,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "works",
      where: { _status: { equals: "published" } },
      sort: "-updatedAt",
      limit: 200,
      depth: 0,
      overrideAccess: true,
    }),
    payload.count({
      collection: "analytics-events",
      where: {
        and: [
          { eventType: { equals: "pageview" } },
          { path: { equals: "/estimate" } },
        ],
      },
      overrideAccess: true,
    }),
    payload.find({
      collection: "analytics-events",
      where: {
        eventType: {
          in: [
            "estimate_start",
            "estimate_complete",
            "estimate_contact",
            "estimate_copy",
            "estimate_submit",
          ],
        },
      },
      limit: 5000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "inquiries",
      sort: "-createdAt",
      limit: 8,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "push-subscriptions",
      sort: "-createdAt",
      limit: 5,
      depth: 0,
      overrideAccess: true,
    }),
  ]);

  // 直近 7 日間の日別 PV 集計
  const dailyMap = new Map<string, number>();
  for (const d of sevenDays) dailyMap.set(d.key, 0);
  let last7DaysPv = 0;

  for (const ev of recentEventsRes.docs) {
    const key = toJSTDateKey(new Date(ev.createdAt));
    if (dailyMap.has(key)) {
      dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
      last7DaysPv++;
    }
  }

  const dailySeries = sevenDays.map((d) => ({
    ...d,
    count: dailyMap.get(d.key) || 0,
  }));
  const maxDailyPv = Math.max(1, ...dailySeries.map((d) => d.count));

  // SNS シェア内訳集計
  const shareBreakdown = {
    share_x: 0,
    share_fb: 0,
    share_line: 0,
    share_copy: 0,
  };
  const articleShareMap = new Map<string, number>();

  for (const ev of allShareEventsRes.docs) {
    if (ev.eventType in shareBreakdown) {
      shareBreakdown[ev.eventType as keyof typeof shareBreakdown]++;
    }
    if (ev.path) {
      articleShareMap.set(ev.path, (articleShareMap.get(ev.path) || 0) + 1);
    }
  }
  const totalShares = allShareEventsRes.totalDocs;

  // お知らせ記事のいいね集計（累計＋記事パス別マップ）
  let totalLikes = 0;
  const newsLikesMap = new Map<string, number>();
  for (const doc of recentNewsDocsRes.docs) {
    const likes = typeof doc.likes === "number" && doc.likes > 0 ? doc.likes : 0;
    if (likes > 0) {
      totalLikes += likes;
      newsLikesMap.set(`/news/${doc.id}`, likes);
    }
  }

  // 人気記事ランキング（TOP 5）
  const articleMap = new Map<
    string,
    {
      path: string;
      title: string;
      articleType: string;
      articleId: string;
      views: number;
      shares: number;
      likes: number;
    }
  >();

  for (const ev of articlePvEventsRes.docs) {
    const existing = articleMap.get(ev.path);
    if (existing) {
      existing.views++;
      if (!existing.title && ev.articleTitle) {
        existing.title = ev.articleTitle;
      }
    } else {
      articleMap.set(ev.path, {
        path: ev.path,
        title: ev.articleTitle || ev.path,
        articleType: ev.articleType || "news",
        articleId: ev.articleId || "",
        views: 1,
        shares: articleShareMap.get(ev.path) || 0,
        likes: newsLikesMap.get(ev.path) || 0,
      });
    }
  }

  const topArticles = Array.from(articleMap.values())
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);
  const maxArticleViews = Math.max(1, topArticles[0]?.views || 1);

  const unreadCount = unreadInquiriesRes.totalDocs;
  const totalPublished = publishedNewsRes.totalDocs + publishedWorksRes.totalDocs;
  const totalDrafts = draftNewsRes.totalDocs + draftWorksRes.totalDocs;

  // お見積りシミュレーター集計
  const estimateViews = estimatePvRes.totalDocs;
  let estimateStarts = 0;
  let estimateCompletes = 0;
  let estimateContacts = 0;
  let estimateCopies = 0;
  let estimateSubmits = 0;
  let last7DaysEstimateCompletes = 0;
  let estimatePriceSum = 0;
  let estimatePriceCount = 0;

  const planStatMap = new Map<
    string,
    { planName: string; completes: number; contacts: number; submits: number }
  >();

  const ensurePlanStat = (planName: string) => {
    let entry = planStatMap.get(planName);
    if (!entry) {
      entry = { planName, completes: 0, contacts: 0, submits: 0 };
      planStatMap.set(planName, entry);
    }
    return entry;
  };

  for (const ev of estimateEventsRes.docs) {
    const planName = ev.articleTitle?.trim() || "プラン未設定";
    if (ev.eventType === "estimate_start") {
      estimateStarts++;
    } else if (ev.eventType === "estimate_complete") {
      estimateCompletes++;
      if (ev.createdAt >= sevenDaysAgoISO) {
        last7DaysEstimateCompletes++;
      }
      const price = Number(ev.articleId);
      if (Number.isFinite(price) && price > 0) {
        estimatePriceSum += price;
        estimatePriceCount++;
      }
      ensurePlanStat(planName).completes++;
    } else if (ev.eventType === "estimate_contact") {
      estimateContacts++;
      ensurePlanStat(planName).contacts++;
    } else if (ev.eventType === "estimate_copy") {
      estimateCopies++;
    } else if (ev.eventType === "estimate_submit") {
      estimateSubmits++;
      ensurePlanStat(planName).submits++;
    }
  }

  const estimateCompleteRate =
    estimateStarts > 0
      ? Math.round((estimateCompletes / estimateStarts) * 100)
      : null;
  const estimateContactRate =
    estimateCompletes > 0
      ? Math.round((estimateContacts / estimateCompletes) * 100)
      : null;
  const estimateSubmitRate =
    estimateCompletes > 0
      ? Math.round((estimateSubmits / estimateCompletes) * 100)
      : null;
  const avgEstimatePrice =
    estimatePriceCount > 0
      ? Math.round(estimatePriceSum / estimatePriceCount)
      : null;

  const estimateFunnelMax = Math.max(
    1,
    estimateViews,
    estimateStarts,
    estimateCompletes,
    estimateContacts,
    estimateSubmits
  );

  const estimateFunnel = [
    {
      key: "views",
      label: "ページ閲覧",
      count: estimateViews,
      rateLabel: null as string | null,
      tone: "is-views",
    },
    {
      key: "starts",
      label: "診断スタート",
      count: estimateStarts,
      rateLabel:
        estimateViews > 0
          ? `閲覧の ${Math.round((estimateStarts / estimateViews) * 100)}%`
          : null,
      tone: "is-starts",
    },
    {
      key: "completes",
      label: "最後まで完了",
      count: estimateCompletes,
      rateLabel:
        estimateCompleteRate !== null
          ? `完了率 ${estimateCompleteRate}%`
          : null,
      tone: "is-completes",
    },
    {
      key: "contacts",
      label: "お問い合わせへ遷移",
      count: estimateContacts,
      rateLabel:
        estimateContactRate !== null
          ? `完了の ${estimateContactRate}%`
          : null,
      tone: "is-contacts",
    },
    {
      key: "submits",
      label: "お問い合わせ送信完了",
      count: estimateSubmits,
      rateLabel:
        estimateSubmitRate !== null
          ? `完了の ${estimateSubmitRate}%`
          : null,
      tone: "is-submits",
    },
  ];

  const topEstimatePlans = Array.from(planStatMap.values())
    .sort((a, b) => b.completes - a.completes || b.contacts - a.contacts)
    .slice(0, 5);
  const maxPlanCompletes = Math.max(1, topEstimatePlans[0]?.completes || 1);

  // サイト育成ボード用：今月の更新回数・最終更新経過日数・今期（30日以上空く前）の連続育成記事数
  const now = new Date();
  const currentMonthPrefix = toJSTDateKey(now).slice(0, 7); // YYYY-MM
  let monthlyUpdates = 0;
  const docTimestamps: number[] = [];

  const allPublishedDocs = [
    ...recentNewsDocsRes.docs,
    ...recentWorksDocsRes.docs,
  ];
  for (const doc of allPublishedDocs) {
    const rawDate = doc.publishedAt || doc.updatedAt || doc.createdAt;
    if (!rawDate) continue;
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) continue;
    docTimestamps.push(d.getTime());
    if (toJSTDateKey(d).startsWith(currentMonthPrefix)) {
      monthlyUpdates++;
    }
  }

  docTimestamps.sort((a, b) => b - a); // 新しい順
  const latestUpdateMs = docTimestamps[0] || 0;
  const daysSinceLastUpdate =
    latestUpdateMs > 0
      ? Math.max(
          0,
          Math.floor((now.getTime() - latestUpdateMs) / (24 * 60 * 60 * 1000))
        )
      : null;

  // 30日以上空いたタイミングがあればそこから先（今期）の記事だけを育成ポイント対象にする
  const WITHER_MS = 30 * 24 * 60 * 60 * 1000;
  let activeCycleCount = 0;
  if (docTimestamps.length > 0 && now.getTime() - docTimestamps[0] < WITHER_MS) {
    activeCycleCount = 1;
    for (let i = 1; i < docTimestamps.length; i++) {
      if (docTimestamps[i - 1] - docTimestamps[i] >= WITHER_MS) {
        break;
      }
      activeCycleCount++;
    }
  }

  // タブバッジ用の現在レベル算出（SiteGrowthBoard と同一基準）
  const isWithered = daysSinceLastUpdate !== null && daysSinceLastUpdate >= 30;
  const growthExp = isWithered
    ? 0
    : activeCycleCount * 10 +
      totalPvRes.totalDocs * 1 +
      totalShares * 10 +
      totalLikes * 10 +
      totalInquiriesRes.totalDocs * 25;
  const growthLevel =
    growthExp >= 900
      ? 5
      : growthExp >= 500
        ? 4
        : growthExp >= 250
          ? 3
          : growthExp >= 100
            ? 2
            : 1;

  // サイト内の重要な通知タイムライン生成（最新順）
  type SiteNotification = {
    id: string;
    category: "alert" | "inquiry" | "estimate" | "push" | "content";
    badge: string;
    title: string;
    detail?: string;
    timestamp: number;
    dateTimeLabel: string;
    href?: string;
    isPinned?: boolean;
  };

  const notifications: SiteNotification[] = [];

  // 1. サイト育成アラート（7日以上未更新の場合に先頭表示）
  if (daysSinceLastUpdate !== null && daysSinceLastUpdate >= 7) {
    const isWitheredAlert = daysSinceLastUpdate >= 30;
    const isPinchAlert = daysSinceLastUpdate >= 21 && daysSinceLastUpdate < 30;
    notifications.push({
      id: "growth-alert",
      category: "alert",
      badge: isWitheredAlert
        ? "育成リセット"
        : isPinchAlert
          ? "更新ピンチ"
          : "更新リマインド",
      title: isWitheredAlert
        ? `前回の記事更新から ${daysSinceLastUpdate} 日経過し、育成ステージがリセットされました`
        : `前回の記事更新から ${daysSinceLastUpdate} 日経過しています（残り ${Math.max(0, 30 - daysSinceLastUpdate)} 日）`,
      detail: "新しいお知らせまたは制作実績を公開すると元気な状態に戻ります。",
      timestamp: now.getTime(),
      dateTimeLabel: formatJSTDateTime(now),
      href: "/ns-console-4383/collections/news/create",
      isPinned: true,
    });
  }

  // 2. お問い合わせ受信
  for (const inq of recentInquiriesRes.docs) {
    const ts = new Date(inq.createdAt).getTime();
    if (Number.isNaN(ts)) continue;
    const isNew = inq.status === "new";
    notifications.push({
      id: `inq-${inq.id}`,
      category: "inquiry",
      badge: isNew ? "未対応の問合せ" : "お問い合わせ",
      title: `${inq.name} 様から「${inq.inquiryType || "お問い合わせ"}」を受信しました`,
      detail: inq.company ? `会社名・屋号：${inq.company}` : undefined,
      timestamp: ts,
      dateTimeLabel: formatJSTDateTime(inq.createdAt),
      href: `/ns-console-4383/collections/inquiries/${inq.id}`,
    });
  }

  // 3. お見積りシミュレーター（完了・問合せ遷移・送信完了）
  const importantEstimateEvents = estimateEventsRes.docs
    .filter(
      (ev) =>
        ev.eventType === "estimate_contact" ||
        ev.eventType === "estimate_complete" ||
        ev.eventType === "estimate_submit"
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 6);

  for (const ev of importantEstimateEvents) {
    const ts = new Date(ev.createdAt).getTime();
    if (Number.isNaN(ts)) continue;
    const plan = ev.articleTitle || "お見積りプラン";
    const priceNum = Number(ev.articleId);
    const priceText =
      Number.isFinite(priceNum) && priceNum > 0
        ? `（税抜目安 ${priceNum.toLocaleString("ja-JP")}円〜）`
        : "";

    let badge = "見積り完了";
    let title = `お見積りシミュレーターで「${plan}」${priceText} が算出されました`;
    if (ev.eventType === "estimate_contact") {
      badge = "見積り→問合せ";
      title = `「${plan}」${priceText} の結果からお問い合わせ画面へ遷移しました`;
    } else if (ev.eventType === "estimate_submit") {
      badge = "見積り送信完了";
      title = `「${plan}」${priceText} の連携フォームからお問い合わせが送信されました`;
    }

    notifications.push({
      id: `est-${ev.id}`,
      category: "estimate",
      badge,
      title,
      detail: [ev.device, ev.os, ev.browser].filter(Boolean).join(" / ") || undefined,
      timestamp: ts,
      dateTimeLabel: formatJSTDateTime(ev.createdAt),
      href: "/ns-console-4383/collections/analytics-events",
    });
  }

  // 4. プッシュ通知の新規購読
  for (const sub of recentPushSubsRes.docs) {
    const ts = new Date(sub.createdAt).getTime();
    if (Number.isNaN(ts)) continue;
    const envLabel = [sub.device, sub.os, sub.browser]
      .filter(Boolean)
      .join(" / ");
    notifications.push({
      id: `push-${sub.id}`,
      category: "push",
      badge: "通知購読",
      title: envLabel
        ? `${envLabel} がプッシュ通知をオンにしました`
        : "新しい端末がプッシュ通知をオンにしました",
      detail: sub.userEmail ? `会員：${sub.userEmail}` : undefined,
      timestamp: ts,
      dateTimeLabel: formatJSTDateTime(sub.createdAt),
      href: "/ns-console-4383/collections/push-subscriptions",
    });
  }

  // 5. お知らせ・制作実績の最新公開（各3件）
  for (const doc of recentNewsDocsRes.docs.slice(0, 3)) {
    const raw = doc.publishedAt || doc.createdAt;
    const ts = new Date(raw).getTime();
    if (Number.isNaN(ts)) continue;
    notifications.push({
      id: `news-${doc.id}`,
      category: "content",
      badge: "お知らせ公開",
      title: `お知らせ「${doc.title}」を公開しました`,
      timestamp: ts,
      dateTimeLabel: formatJSTDateTime(raw),
      href: `/ns-console-4383/collections/news/${doc.id}`,
    });
  }

  for (const doc of recentWorksDocsRes.docs.slice(0, 3)) {
    const raw = doc.publishedAt || doc.createdAt;
    const ts = new Date(raw).getTime();
    if (Number.isNaN(ts)) continue;
    notifications.push({
      id: `works-${doc.id}`,
      category: "content",
      badge: "制作実績公開",
      title: `制作実績「${doc.title}」を公開しました`,
      timestamp: ts,
      dateTimeLabel: formatJSTDateTime(raw),
      href: `/ns-console-4383/collections/works/${doc.id}`,
    });
  }

  notifications.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.timestamp - a.timestamp;
  });
  const latestNotifications = notifications.slice(0, 12);

  const overviewContent = (
    <>
      {/* KPI カード 4 枚 */}
      <div className="nsp-dash__kpis">
        <div className="nsp-dash__kpi">
          <span className="nsp-dash__kpi-label">累計ページ閲覧数（PV）</span>
          <p className="nsp-dash__kpi-value">
            {totalPvRes.totalDocs.toLocaleString()}
          </p>
          <span className="nsp-dash__kpi-sub">
            直近 7 日間：<strong>{last7DaysPv.toLocaleString()}</strong> PV
          </span>
        </div>

        <div className="nsp-dash__kpi">
          <span className="nsp-dash__kpi-label">SNS シェア合計</span>
          <p className="nsp-dash__kpi-value">{totalShares.toLocaleString()}</p>
          <span className="nsp-dash__kpi-sub">
            X {shareBreakdown.share_x} / FB {shareBreakdown.share_fb} / LINE{" "}
            {shareBreakdown.share_line} / URL {shareBreakdown.share_copy}
          </span>
        </div>

        <Link
          href="/ns-console-4383/collections/inquiries"
          className={`nsp-dash__kpi nsp-dash__kpi--link ${
            unreadCount > 0 ? "nsp-dash__kpi--alert" : ""
          }`}
        >
          <span className="nsp-dash__kpi-label">未対応のお問い合わせ</span>
          <p className="nsp-dash__kpi-value">{unreadCount}</p>
          <span className="nsp-dash__kpi-sub">
            {unreadCount > 0
              ? "クリックして返信・確認する →"
              : "未対応の問い合わせはありません"}
          </span>
        </Link>

        <div className="nsp-dash__kpi">
          <span className="nsp-dash__kpi-label">公開コンテンツ / 通知購読</span>
          <p className="nsp-dash__kpi-value">
            {totalPublished}
            <span className="nsp-dash__kpi-unit">記事</span>
          </p>
          <span className="nsp-dash__kpi-sub">
            下書き {totalDrafts}件 ／ 通知購読{" "}
            <strong>{pushSubsRes.totalDocs}</strong>端末
          </span>
        </div>
      </div>

      {/* メイン 2 カラム（左：7日間グラフ＋シェア内訳 ／ 右：人気記事＋未対応お問い合わせ） */}
      <div className="nsp-dash__grid">
        {/* 左カラム */}
        <div className="nsp-dash__panel">
          <div className="nsp-dash__panel-head">
            <h3 className="nsp-dash__panel-title">直近 7 日間のアクセス推移</h3>
            <span className="nsp-dash__panel-meta">日本時間（JST）</span>
          </div>

          <div className="nsp-dash__chart" role="img" aria-label="直近7日間のPV推移">
            {dailySeries.map((day) => {
              const heightPct =
                day.count > 0 ? Math.max(10, Math.round((day.count / maxDailyPv) * 100)) : 4;
              return (
                <div key={day.key} className="nsp-dash__bar-col">
                  <span className="nsp-dash__bar-count">{day.count}</span>
                  <div className="nsp-dash__bar-track">
                    <div
                      className={`nsp-dash__bar-fill ${
                        day.count === 0 ? "is-empty" : ""
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="nsp-dash__bar-label">{day.label}</span>
                </div>
              );
            })}
          </div>

          {/* シェア内訳 */}
          <div className="nsp-dash__shares">
            <h4 className="nsp-dash__sub-title">シェアボタン内訳</h4>
            <div className="nsp-dash__share-pills">
              <div className="nsp-dash__share-pill">
                <span>X</span>
                <strong>{shareBreakdown.share_x}</strong>
              </div>
              <div className="nsp-dash__share-pill">
                <span>Facebook</span>
                <strong>{shareBreakdown.share_fb}</strong>
              </div>
              <div className="nsp-dash__share-pill">
                <span>LINE</span>
                <strong>{shareBreakdown.share_line}</strong>
              </div>
              <div className="nsp-dash__share-pill">
                <span>URLコピー</span>
                <strong>{shareBreakdown.share_copy}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* 右カラム */}
        <div className="nsp-dash__panel">
          <div className="nsp-dash__panel-head">
            <h3 className="nsp-dash__panel-title">人気記事ランキング（TOP 5）</h3>
            <span className="nsp-dash__panel-meta">PV / いいね / シェア</span>
          </div>

          {topArticles.length > 0 ? (
            <ol className="nsp-dash__ranking">
              {topArticles.map((art, idx) => {
                const editHref =
                  art.articleId && /^\d+$/.test(art.articleId)
                    ? `/ns-console-4383/collections/${art.articleType}/${art.articleId}`
                    : art.path;
                const widthPct = Math.max(
                  8,
                  Math.round((art.views / maxArticleViews) * 100)
                );

                return (
                  <li key={art.path} className="nsp-dash__rank-item">
                    <a href={editHref} className="nsp-dash__rank-link">
                      <span className="nsp-dash__rank-num">{idx + 1}</span>
                      <div className="nsp-dash__rank-body">
                        <div className="nsp-dash__rank-row">
                          <span className="nsp-dash__rank-tag">
                            {art.articleType === "works" ? "WORKS" : "NEWS"}
                          </span>
                          <span className="nsp-dash__rank-title">
                            {art.title}
                          </span>
                        </div>
                        <div className="nsp-dash__rank-bar-wrap">
                          <div
                            className="nsp-dash__rank-bar"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                      <div className="nsp-dash__rank-stats">
                        <strong>{art.views} PV</strong>
                        {art.likes > 0 && <span>♡ {art.likes}</span>}
                        {art.shares > 0 && <span>{art.shares} シェア</span>}
                      </div>
                    </a>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="nsp-dash__empty">
              まだ記事の閲覧データがありません。公開ページの閲覧やシェアボタンのクリックがあると自動で集計されます。
            </p>
          )}

          {unreadInquiriesRes.docs.length > 0 && (
            <div className="nsp-dash__inquiries">
              <h4 className="nsp-dash__sub-title">未対応のお問い合わせ</h4>
              <ul className="nsp-dash__inquiry-list">
                {unreadInquiriesRes.docs.map((inq) => (
                  <li key={inq.id}>
                    <a
                      href={`/ns-console-4383/collections/inquiries/${inq.id}`}
                      className="nsp-dash__inquiry-link"
                    >
                      <span className="nsp-dash__inquiry-badge">未対応</span>
                      <span className="nsp-dash__inquiry-name">
                        {inq.name} 様（{inq.inquiryType}）
                      </span>
                      <span className="nsp-dash__inquiry-arrow">→</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const estimateContent = (
    <div className="nsp-dash__panel nsp-dash__panel--estimate">
        <div className="nsp-dash__panel-head">
          <div>
            <h3 className="nsp-dash__panel-title">
              お見積りシミュレーター分析
            </h3>
            <span className="nsp-dash__panel-meta">
              診断完了〜お問い合わせ遷移ファネル（累計 ／ 直近7日間の完了{" "}
              <strong>{last7DaysEstimateCompletes}</strong>件）
            </span>
          </div>
          <div className="nsp-dash__est-chips">
            <span className="nsp-dash__est-chip">
              完了率{" "}
              <strong>
                {estimateCompleteRate !== null ? `${estimateCompleteRate}%` : "—"}
              </strong>
            </span>
            <span className="nsp-dash__est-chip is-accent">
              問合せ遷移率{" "}
              <strong>
                {estimateContactRate !== null ? `${estimateContactRate}%` : "—"}
              </strong>
            </span>
            <span className="nsp-dash__est-chip">
              平均概算{" "}
              <strong>
                {avgEstimatePrice !== null
                  ? `${Math.round(avgEstimatePrice / 10000).toLocaleString()}万円`
                  : "—"}
              </strong>
            </span>
            <span className="nsp-dash__est-chip">
              結果コピー <strong>{estimateCopies}</strong>件
            </span>
          </div>
        </div>

        <div className="nsp-dash__est-grid">
          {/* 左：ファネル横棒グラフ */}
          <div className="nsp-dash__est-col">
            <h4 className="nsp-dash__sub-title">ステップ別ファネル</h4>
            <ol className="nsp-dash__funnel">
              {estimateFunnel.map((stage, idx) => {
                const widthPct =
                  stage.count > 0
                    ? Math.max(
                        6,
                        Math.round((stage.count / estimateFunnelMax) * 100)
                      )
                    : 0;
                return (
                  <li key={stage.key} className="nsp-dash__funnel-item">
                    <div className="nsp-dash__funnel-head">
                      <span className="nsp-dash__funnel-step">
                        <span className="nsp-dash__funnel-num">{idx + 1}</span>
                        {stage.label}
                      </span>
                      <span className="nsp-dash__funnel-nums">
                        {stage.rateLabel && (
                          <span className="nsp-dash__funnel-rate">
                            {stage.rateLabel}
                          </span>
                        )}
                        <strong>{stage.count.toLocaleString()}</strong>
                        <span className="nsp-dash__funnel-unit">件</span>
                      </span>
                    </div>
                    <div className="nsp-dash__funnel-track">
                      <div
                        className={`nsp-dash__funnel-bar ${stage.tone}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 右：プラン別内訳 */}
          <div className="nsp-dash__est-col">
            <h4 className="nsp-dash__sub-title">
              人気プラン別内訳（完了数 / 問合せ遷移）
            </h4>
            {topEstimatePlans.length > 0 ? (
              <ul className="nsp-dash__plan-list">
                {topEstimatePlans.map((plan) => {
                  const widthPct = Math.max(
                    8,
                    Math.round((plan.completes / maxPlanCompletes) * 100)
                  );
                  return (
                    <li key={plan.planName} className="nsp-dash__plan-item">
                      <div className="nsp-dash__plan-head">
                        <span className="nsp-dash__plan-name">
                          {plan.planName}
                        </span>
                        <span className="nsp-dash__plan-stats">
                          <strong>{plan.completes}</strong>完了
                          <span>／</span>
                          <strong className="is-contact">{plan.contacts}</strong>
                          遷移
                          {plan.submits > 0 && (
                            <>
                              <span>／</span>
                              <strong className="is-submit">
                                {plan.submits}
                              </strong>
                              送信
                            </>
                          )}
                        </span>
                      </div>
                      <div className="nsp-dash__rank-bar-wrap">
                        <div
                          className="nsp-dash__rank-bar"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="nsp-dash__empty">
                まだお見積りシミュレーターの完了データがありません。本番環境でユーザーがシミュレーションを完了すると、プラン別の内訳やお問い合わせ遷移率が自動で集計されます。
              </p>
            )}
          </div>
        </div>
      </div>
  );

  const growthContent = (
    <SiteGrowthBoard
      publishedCount={totalPublished}
      activeCycleCount={activeCycleCount}
      totalPv={totalPvRes.totalDocs}
      totalShares={totalShares}
      totalLikes={totalLikes}
      totalInquiries={totalInquiriesRes.totalDocs}
      totalEstimateCompletes={estimateCompletes}
      totalPushSubs={pushSubsRes.totalDocs}
      monthlyUpdates={monthlyUpdates}
      daysSinceLastUpdate={daysSinceLastUpdate}
    />
  );

  return (
    <section className="nsp-dash" aria-label="サイト分析ダッシュボード">
      <div className="nsp-dash__header">
        <div>
          <span className="nsp-dash__eyebrow">NSPRODUCE ANALYTICS</span>
          <h2 className="nsp-dash__title">サイト状況ダッシュボード</h2>
        </div>
        <div className="nsp-dash__quick-links">
          <Link
            href="/ns-console-4383/collections/news/create"
            className="nsp-dash__quick-btn nsp-dash__quick-btn--primary"
          >
            ＋ お知らせを書く
          </Link>
          <Link
            href="/ns-console-4383/collections/works/create"
            className="nsp-dash__quick-btn"
          >
            ＋ 制作実績を追加
          </Link>
        </div>
      </div>

      <AdminDashboardTabs
        unreadCount={unreadCount}
        estimateCompletes={estimateCompletes}
        growthLevel={growthLevel}
        overviewContent={overviewContent}
        estimateContent={estimateContent}
        growthContent={growthContent}
      />

      {/* サイト内の重要な通知・最新アクティビティ（日時付き） */}
      <div className="nsp-dash__panel nsp-dash__panel--notices">
        <div className="nsp-dash__panel-head">
          <div>
            <h3 className="nsp-dash__panel-title">
              サイト内の重要な通知・最新履歴
            </h3>
            <span className="nsp-dash__panel-meta">
              お問い合わせ・お見積り・通知購読・公開履歴（日本時間 / 最新12件）
            </span>
          </div>
          {unreadCount > 0 && (
            <Link
              href="/ns-console-4383/collections/inquiries"
              className="nsp-dash__notice-alert-link"
            >
              未対応のお問い合わせ {unreadCount}件を確認 →
            </Link>
          )}
        </div>

        {latestNotifications.length > 0 ? (
          <ul className="nsp-dash__notice-list">
            {latestNotifications.map((item) => {
              const content = (
                <>
                  <time className="nsp-dash__notice-time">
                    {item.dateTimeLabel}
                  </time>
                  <span
                    className={`nsp-dash__notice-badge is-${item.category}`}
                  >
                    {item.badge}
                  </span>
                  <div className="nsp-dash__notice-body">
                    <span className="nsp-dash__notice-title">{item.title}</span>
                    {item.detail && (
                      <span className="nsp-dash__notice-detail">
                        {item.detail}
                      </span>
                    )}
                  </div>
                  {item.href && (
                    <span className="nsp-dash__notice-arrow" aria-hidden="true">
                      →
                    </span>
                  )}
                </>
              );

              return (
                <li
                  key={item.id}
                  className={`nsp-dash__notice-item ${
                    item.isPinned ? "is-pinned" : ""
                  }`}
                >
                  {item.href ? (
                    <a href={item.href} className="nsp-dash__notice-row">
                      {content}
                    </a>
                  ) : (
                    <div className="nsp-dash__notice-row">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="nsp-dash__empty">
            まだ通知履歴がありません。お問い合わせ受信やお見積り完了、通知購読があると日時付きでここに表示されます。
          </p>
        )}
      </div>
    </section>
  );
};

export default AdminDashboard;
