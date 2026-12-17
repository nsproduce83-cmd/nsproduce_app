export type PurposeId = "new_site" | "renewal" | "lp" | "partial";

export type RouteKey = "site" | "lp" | "partial";

export type EstimateOption = {
  id: string;
  label: string;
  description: string;
  price: number;
  weeks: number;
  badge?: string;
  /** このルートを選択した場合の分岐先（STEP 1 のみ使用） */
  route?: RouteKey;
  /** 表示条件（指定がなければ全ルート表示） */
  routes?: RouteKey[];
  /** ルート別の金額上書き */
  priceByRoute?: Partial<Record<RouteKey, number>>;
};

export type EstimateLineItem = {
  category: string;
  label: string;
  price: number;
  note?: string;
};

export type EstimateResult = {
  planName: string;
  planCatch: string;
  totalPrice: number;
  totalPriceWithTax: number;
  estimatedPeriod: string;
  items: EstimateLineItem[];
  summaryText: string;
};

/**
 * ============================================================
 * お見積りシミュレーター設定データ
 * 金額（税抜・円）や文言はここを編集するだけで反映されます
 * ============================================================
 */

export const PURPOSE_OPTIONS: EstimateOption[] = [
  {
    id: "new_site",
    label: "Webサイトを新しく作りたい",
    description: "コーポレートサイトや事業紹介サイトをゼロから構築します。",
    price: 0,
    weeks: 0,
    badge: "人気",
    route: "site",
  },
  {
    id: "renewal",
    label: "今のサイトをリニューアルしたい",
    description: "デザイン刷新・スマホ最適化・更新しやすいCMS化を行います。",
    price: 30000,
    weeks: 1,
    route: "site",
  },
  {
    id: "lp",
    label: "LP（1ページ完結）を作りたい",
    description: "商品・サービス訴求やキャンペーン、採用向けの縦長ページ制作です。",
    price: 0,
    weeks: 0,
    route: "lp",
  },
  {
    id: "partial",
    label: "既存サイトの改修・CMS導入",
    description: "デザインの部分調整、CMS組み込み、表示速度改善や機能追加など。",
    price: 0,
    weeks: 0,
    route: "partial",
  },
];

export const SCOPE_STEP_META: Record<
  RouteKey,
  { question: string; lead: string }
> = {
  site: {
    question: "サイトの規模感（ページ数）はどのくらいですか？",
    lead: "トップページと下層ページを合わせた目安でお選びください。",
  },
  lp: {
    question: "LPのボリューム感はどのくらいを想定していますか？",
    lead: "伝えたい情報量や構成イメージに近いものをお選びください。",
  },
  partial: {
    question: "ご希望のご依頼内容に近いものはどれですか？",
    lead: "現在の課題や、実現したいことに近い項目をお選びください。",
  },
};

export const SCOPE_OPTIONS: EstimateOption[] = [
  // --- site ルート（新規・リニューアル） ---
  {
    id: "site_compact",
    label: "コンパクト（〜5ページ）",
    description: "トップ・事業紹介・概要・お問い合わせなど、名刺代わりの構成。",
    price: 100000,
    weeks: 3,
    routes: ["site"],
  },
  {
    id: "site_standard",
    label: "スタンダード（6〜12ページ）",
    description: "サービス詳細・実績・お知らせなど、信頼感と集客を両立する構成。",
    price: 200000,
    weeks: 5,
    badge: "おすすめ",
    routes: ["site"],
  },
  {
    id: "site_large",
    label: "しっかり規模（13ページ〜）",
    description: "複数事業・採用・事例紹介まで備えた本格的なWebサイト構成。",
    price: 300000,
    weeks: 8,
    routes: ["site"],
  },
  {
    id: "site_undecided",
    label: "まだ決まっていない（相談して決定）",
    description: "目的に合う構成から一緒に整理します（標準規模で仮算出）。",
    price: 200000,
    weeks: 4,
    routes: ["site"],
  },

  // --- lp ルート ---
  {
    id: "lp_light",
    label: "ライト構成（5〜6セクション）",
    description: "要点を絞ってスピーディに公開したい告知やキャンペーン向け。",
    price: 150000,
    weeks: 2,
    routes: ["lp"],
  },
  {
    id: "lp_standard",
    label: "スタンダード構成（8〜12セクション）",
    description: "課題提示・強み・事例・FAQまで王道の訴求ストーリーで構成。",
    price: 240000,
    weeks: 3,
    badge: "おすすめ",
    routes: ["lp"],
  },
  {
    id: "lp_long",
    label: "ロング構成（詳細比較・事例充実）",
    description: "高単価商材やBtoB向けに、納得感を高める充実した情報設計。",
    price: 340000,
    weeks: 4,
    routes: ["lp"],
  },

  // --- partial ルート ---
  {
    id: "partial_cms",
    label: "お知らせ・実績などのCMS導入",
    description: "管理画面からご自身で記事や画像を更新できるようにします。",
    price: 120000,
    weeks: 2,
    badge: "人気",
    routes: ["partial"],
  },
  {
    id: "partial_ui",
    label: "デザイン改修・スマホ対応・高速化",
    description: "既存ページの見た目改善、レスポンシブ対応、表示速度の最適化。",
    price: 80000,
    weeks: 1.5,
    routes: ["partial"],
  },
  {
    id: "partial_feature",
    label: "新機能の追加開発",
    description: "フォーム刷新、会員限定エリア、見積もりツールなどの機能追加。",
    price: 150000,
    weeks: 3,
    routes: ["partial"],
  },
  {
    id: "partial_spot",
    label: "スポット修正・運用のご相談",
    description: "まずは小さく相談したい、保守や細かな修正を依頼したい方向け。",
    price: 50000,
    weeks: 1,
    routes: ["partial"],
  },
];

export const DESIGN_OPTIONS: EstimateOption[] = [
  {
    id: "design_full",
    label: "構成・デザインからすべてお任せ",
    description: "ヒアリングをもとに、構成案・デザイン・実装まで一貫対応します。",
    price: 80000,
    priceByRoute: { site: 80000, lp: 50000, partial: 40000 },
    weeks: 1.5,
    badge: "お任せ",
  },
  {
    id: "design_assist",
    label: "参考サイトあり／原稿や写真は用意可能",
    description: "方向性や素材をご共有いただき、デザイン調整と実装を効率よく進行します。",
    price: 40000,
    priceByRoute: { site: 40000, lp: 25000, partial: 20000 },
    weeks: 1,
  },
  {
    id: "design_coding_only",
    label: "デザインデータあり（実装のみ依頼）",
    description: "Figma等のデザインデータをご支給いただき、コーディング・CMS実装を行います。",
    price: 0,
    weeks: 0,
  },
];

export const FEATURE_OPTIONS: EstimateOption[] = [
  {
    id: "feat_cms",
    label: "お知らせ・実績の更新機能（CMS）",
    description: "管理画面からいつでも記事や画像を簡単に追加・編集できます。",
    price: 80000,
    weeks: 1,
    badge: "人気",
  },
  {
    id: "feat_contact",
    label: "お問い合わせフォーム（自動返信付き）",
    description: "入力チェック・自動返信メール・スパム対策（Turnstile）付き。",
    price: 30000,
    weeks: 0.5,
    badge: "おすすめ",
  },
  {
    id: "feat_member",
    label: "会員限定ページ・ログイン機能",
    description: "特定のユーザーだけが閲覧できるクローズドな実績・資料ページを構築。",
    price: 100000,
    weeks: 1.5,
  },
  {
    id: "feat_motion",
    label: "動きのある演出・リッチUI",
    description: "スクロール連動アニメーションやインタラクティブな表現を追加します。",
    price: 50000,
    weeks: 1,
  },
  {
    id: "feat_seo",
    label: "SEO基本設計・アクセス解析設定",
    description: "OGP・サイトマップ・Search Console連携・計測の初期設定を行います。",
    price: 30000,
    weeks: 0.5,
  },
  {
    id: "feat_pwa",
    label: "PWA（アプリ化）・プッシュ通知",
    description: "スマホのホーム画面に追加でき、更新情報をプッシュ通知できます。",
    price: 70000,
    weeks: 1,
  },
];

export const TIMELINE_OPTIONS: EstimateOption[] = [
  {
    id: "time_normal",
    label: "標準スケジュールでお任せ",
    description: "品質を保ちながら無理のない進行で公開を目指します。",
    price: 0,
    weeks: 0,
  },
  {
    id: "time_rush",
    label: "なるべく早めに公開したい（特急対応）",
    description: "優先的にスケジュールを調整します（内容により要相談）。",
    price: 50000,
    weeks: -1,
  },
  {
    id: "time_flexible",
    label: "じっくり進めたい・公開時期は未定",
    description: "ご準備のペースに合わせて柔軟にスケジュールを組みます。",
    price: 0,
    weeks: 0,
  },
];

export function formatYen(amount: number): string {
  return `${amount.toLocaleString("ja-JP")}円`;
}

export function getOptionPrice(option: EstimateOption, route: RouteKey): number {
  if (option.priceByRoute && typeof option.priceByRoute[route] === "number") {
    return option.priceByRoute[route]!;
  }
  return option.price;
}

export function calculateEstimate(params: {
  purposeId: PurposeId;
  scopeId: string;
  designId: string;
  featureIds: string[];
  timelineId: string;
}): EstimateResult {
  const purpose =
    PURPOSE_OPTIONS.find((o) => o.id === params.purposeId) ?? PURPOSE_OPTIONS[0];
  const route: RouteKey = purpose.route ?? "site";
  const scope =
    SCOPE_OPTIONS.find((o) => o.id === params.scopeId) ??
    SCOPE_OPTIONS.find((o) => o.routes?.includes(route))!;
  const design =
    DESIGN_OPTIONS.find((o) => o.id === params.designId) ?? DESIGN_OPTIONS[0];
  const timeline =
    TIMELINE_OPTIONS.find((o) => o.id === params.timelineId) ??
    TIMELINE_OPTIONS[0];

  const items: EstimateLineItem[] = [];
  let totalWeeks = 0;

  // 1. ベース（規模・作業範囲）
  items.push({
    category: "ベース制作",
    label: `${purpose.label}（${scope.label}）`,
    price: scope.price,
  });
  totalWeeks += scope.weeks;

  // リニューアル時の既存診断・移行サポート
  if (purpose.price > 0) {
    items.push({
      category: "リニューアル対応",
      label: "既存サイト構成見直し・移行サポート",
      price: purpose.price,
    });
    totalWeeks += purpose.weeks;
  }

  // 2. デザイン・素材対応
  const designPrice = getOptionPrice(design, route);
  items.push({
    category: "デザイン・設計",
    label: design.label,
    price: designPrice,
    note: designPrice === 0 ? "デザイン支給のため加算なし" : undefined,
  });
  totalWeeks += design.weeks;

  // 3. 追加機能
  const selectedFeatures = FEATURE_OPTIONS.filter((f) =>
    params.featureIds.includes(f.id)
  );
  for (const feat of selectedFeatures) {
    // 改修ルートで「CMS導入」をベース選択済みの場合の重複加算を防止
    if (scope.id === "partial_cms" && feat.id === "feat_cms") {
      continue;
    }
    items.push({
      category: "機能・オプション",
      label: feat.label,
      price: feat.price,
    });
    totalWeeks += feat.weeks;
  }

  // 4. スケジュール
  if (timeline.price > 0) {
    items.push({
      category: "スケジュール",
      label: timeline.label,
      price: timeline.price,
    });
  }
  totalWeeks = Math.max(1, totalWeeks + timeline.weeks);

  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
  const totalPriceWithTax = Math.round(totalPrice * 1.1);

  // 制作期間の目安フォーマット（8週間以上は0.5ヶ月単位で丸めて表記）
  const minWeeks = Math.max(1, Math.floor(totalWeeks));
  const maxWeeks = Math.max(minWeeks + 1, Math.ceil(totalWeeks + 1.5));
  let estimatedPeriod: string;
  if (maxWeeks >= 8) {
    const minMonths = Math.round((minWeeks / 4) * 2) / 2;
    const maxMonths = Math.max(
      minMonths + 0.5,
      Math.round((maxWeeks / 4) * 2) / 2
    );
    const fmt = (m: number) => (Number.isInteger(m) ? `${m}` : m.toFixed(1));
    estimatedPeriod = `約 ${fmt(minMonths)}〜${fmt(maxMonths)}ヶ月`;
  } else {
    estimatedPeriod = `約 ${minWeeks}〜${maxWeeks}週間`;
  }

  // おすすめプラン名＆一言アドバイス
  let planName = "スタンダード制作プラン";
  let planCatch =
    "目的と運用しやすさのバランスが取れた構成です。公開後も育てていけるサイトをご提案します。";

  if (route === "lp") {
    planName = "LP制作・訴求特化プラン";
    planCatch =
      "ターゲットに価値がまっすぐ伝わる構成と導線設計で、お問い合わせや成約につながる1ページを制作します。";
  } else if (route === "partial") {
    planName = "スポット改修・機能アップデートプラン";
    planCatch =
      "今のサイトの良さを活かしながら、必要な部分に絞ってスピーディに課題解決・機能拡張を行います。";
  } else if (scope.id === "site_compact") {
    planName = "ライトスタート制作プラン";
    planCatch =
      "まずは必要な情報をしっかり伝えつつ、将来の拡張も見据えた軽量・高速なWebサイトを構築します。";
  } else if (scope.id === "site_large") {
    planName = "フルカスタム構築プラン";
    planCatch =
      "複数コンテンツや更新運用まで見据えた本格構成です。情報設計から実装まで丁寧に伴走します。";
  } else if (params.purposeId === "renewal") {
    planName = "リニューアル＆運用最適化プラン";
    planCatch =
      "既存サイトの課題を整理し、デザイン刷新と管理しやすいCMS設計で成果の出るサイトへ生まれ変わらせます。";
  }

  // お問い合わせフォームへ自動転記するテキスト
  const lines = [
    "【お見積りシミュレーター結果】",
    `■ おすすめプラン：${planName}`,
    `■ 概算お見積り：${formatYen(totalPrice)}〜（税抜） / 税込目安 ${formatYen(totalPriceWithTax)}〜`,
    `■ 制作期間の目安：${estimatedPeriod}`,
    "",
    "【選択した条件・内訳（税抜）】",
    ...items.map(
      (item) =>
        `・[${item.category}] ${item.label}：${
          item.price === 0 ? "0円" : `${formatYen(item.price)}（税抜）`
        }`
    ),
    ...(timeline.price === 0 ? [`・[ご希望時期] ${timeline.label}`] : []),
    "",
    "【その他ご要望・補足】",
    "（現在のサイトURLや、気になっている点などがあればご自由にご記入ください）",
  ];

  return {
    planName,
    planCatch,
    totalPrice,
    totalPriceWithTax,
    estimatedPeriod,
    items,
    summaryText: lines.join("\n"),
  };
}
