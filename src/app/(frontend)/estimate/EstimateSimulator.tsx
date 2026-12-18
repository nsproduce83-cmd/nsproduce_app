"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sendTrackEvent } from "@/utils/trackEvent";
import EstimatePrintSheet from "./EstimatePrintSheet";
import {
  DESIGN_OPTIONS,
  FEATURE_OPTIONS,
  PURPOSE_OPTIONS,
  SCOPE_OPTIONS,
  SCOPE_STEP_META,
  TIMELINE_OPTIONS,
  calculateEstimate,
  formatYen,
  getOptionPrice,
  type PurposeId,
  type RouteKey,
} from "./estimateData";

const TOTAL_STEPS = 5;
export const ESTIMATE_STORAGE_KEY = "nsproduce_estimate_draft";

function BadgeBubble({ label }: { label: string }) {
  const isPopular = label === "人気";
  const isRecommend = label === "おすすめ";

  return (
    <span
      className={`p-estimate__card-badge ${
        isRecommend ? "is-recommend" : ""
      }`}
    >
      {isPopular ? (
        <svg
          className="p-estimate__card-badge-icon"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13.5 2.2c.2 2.4-.9 4.4-2.4 5.9-1.1 1.1-2.1 2.2-2.1 4.1 0 1.3.7 2.4 1.8 3-.4-1.3.2-2.6 1.2-3.4.3 1.4 1.2 2.1 1.2 3.5 0 1.4-1.1 2.5-2.5 2.7 3.2.5 6.3-1.8 6.8-5.2.5-3.4-1.3-6.6-2.8-8.6-.4-.6-.8-1.3-1.2-2zM11.6 21.8c-4 0-7.1-3-7.1-7 0-2.9 1.6-5.5 3.6-7.6.1 1.4.6 2.5 1.4 3.4-.6.8-1 1.8-1 2.9 0 2.6 2.1 4.6 4.7 4.6.5 0 1-.1 1.4-.2-1 2.3-1.9 3.9-3 3.9z" />
        </svg>
      ) : (
        <svg
          className="p-estimate__card-badge-icon"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M2 10.5A1.5 1.5 0 0 1 3.5 9H6v12H3.5A1.5 1.5 0 0 1 2 19.5v-9zM8 21h9.2a2.5 2.5 0 0 0 2.43-1.92l1.28-5.4A2.5 2.5 0 0 0 18.48 10H14.5l.65-3.42a2.2 2.2 0 0 0-3.95-1.74L8 9.2V21z" />
        </svg>
      )}
      <span>{label}</span>
    </span>
  );
}

export default function EstimateSimulator() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const hasTrackedStartRef = useRef(false);
  const hasTrackedCompleteRef = useRef(false);

  const [step, setStep] = useState<number>(1); // 1..5, 6 = 結果
  const [direction, setDirection] = useState<"idle" | "next" | "prev">("idle");
  const [purposeId, setPurposeId] = useState<PurposeId | null>(null);
  const [scopeId, setScopeId] = useState<string | null>(null);
  const [designId, setDesignId] = useState<string | null>(null);
  const [featureIds, setFeatureIds] = useState<string[]>([]);
  const [timelineId, setTimelineId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPrintSheet, setShowPrintSheet] = useState(false);

  const selectedPurpose = useMemo(
    () => PURPOSE_OPTIONS.find((o) => o.id === purposeId) ?? null,
    [purposeId]
  );

  const route: RouteKey = selectedPurpose?.route ?? "site";

  const availableScopes = useMemo(
    () => SCOPE_OPTIONS.filter((o) => !o.routes || o.routes.includes(route)),
    [route]
  );

  const availableFeatures = useMemo(() => {
    // 改修ルートで「CMS導入」をベース選択済みの場合、重複するCMSオプションを除外
    if (scopeId === "partial_cms") {
      return FEATURE_OPTIONS.filter((f) => f.id !== "feat_cms");
    }
    return FEATURE_OPTIONS;
  }, [scopeId]);

  const selectedTimelineLabel = useMemo(
    () =>
      TIMELINE_OPTIONS.find((o) => o.id === timelineId)?.label ??
      TIMELINE_OPTIONS[0].label,
    [timelineId]
  );

  const result = useMemo(() => {
    if (step !== 6 || !purposeId || !scopeId || !designId || !timelineId) {
      return null;
    }
    return calculateEstimate({
      purposeId,
      scopeId,
      designId,
      featureIds,
      timelineId,
    });
  }, [step, purposeId, scopeId, designId, featureIds, timelineId]);

  // 結果画面（STEP 6）到達時に1回だけ完了イベントを計測
  useEffect(() => {
    if (step === 6 && result && !hasTrackedCompleteRef.current) {
      hasTrackedCompleteRef.current = true;
      sendTrackEvent({
        eventType: "estimate_complete",
        path: "/estimate",
        articleType: "page",
        articleId: String(result.totalPrice),
        articleTitle: result.planName,
      });
    }
  }, [step, result]);

  const scrollToTopOfCard = () => {
    if (!containerRef.current) return;
    const top =
      containerRef.current.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };

  const goToStep = (nextStep: number) => {
    setDirection(nextStep >= step ? "next" : "prev");
    setStep(nextStep);
    scrollToTopOfCard();
  };

  const handleSelectPurpose = (id: PurposeId) => {
    const prevRoute = selectedPurpose?.route;
    const nextPurpose = PURPOSE_OPTIONS.find((o) => o.id === id);
    if (!hasTrackedStartRef.current) {
      hasTrackedStartRef.current = true;
      sendTrackEvent({
        eventType: "estimate_start",
        path: "/estimate",
        articleType: "page",
        articleId: id,
        articleTitle: nextPurpose?.label,
      });
    }
    setPurposeId(id);
    // ルートが変わった場合は STEP 2 の選択をリセット
    if (prevRoute && nextPurpose?.route !== prevRoute) {
      setScopeId(null);
    }
    goToStep(2);
  };

  const handleSelectScope = (id: string) => {
    setScopeId(id);
    if (id === "partial_cms") {
      setFeatureIds((prev) => prev.filter((f) => f !== "feat_cms"));
    }
    goToStep(3);
  };

  const handleSelectDesign = (id: string) => {
    setDesignId(id);
    goToStep(4);
  };

  const handleToggleFeature = (id: string) => {
    setFeatureIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectTimeline = (id: string) => {
    setTimelineId(id);
    goToStep(6);
  };

  const handleReset = () => {
    hasTrackedStartRef.current = false;
    hasTrackedCompleteRef.current = false;
    setPurposeId(null);
    setScopeId(null);
    setDesignId(null);
    setFeatureIds([]);
    setTimelineId(null);
    setCopied(false);
    setShowPrintSheet(false);
    goToStep(1);
  };

  const handleProceedToContact = () => {
    if (!result) return;
    sendTrackEvent({
      eventType: "estimate_contact",
      path: "/estimate",
      articleType: "page",
      articleId: String(result.totalPrice),
      articleTitle: result.planName,
    });
    try {
      sessionStorage.setItem(
        ESTIMATE_STORAGE_KEY,
        JSON.stringify({
          inquiryType: "お見積り・料金のご相談",
          message: result.summaryText,
          planName: result.planName,
          totalPrice: result.totalPrice,
          createdAt: Date.now(),
        })
      );
    } catch {
      // sessionStorage 利用不可環境でも遷移は継続
    }
    router.push("/contact?from=estimate");
  };

  const handleCopySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.summaryText);
      setCopied(true);
      sendTrackEvent({
        eventType: "estimate_copy",
        path: "/estimate",
        articleType: "page",
        articleId: String(result.totalPrice),
        articleTitle: result.planName,
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const progressPercent =
    step > TOTAL_STEPS ? 100 : Math.round(((step - 1) / TOTAL_STEPS) * 100);

  // 選択済み条件のクイックチップ（未選択ステップ以降には飛ばせないよう連番で表示）
  const breadcrumbs = useMemo(() => {
    const list: { targetStep: number; label: string }[] = [];
    if (!selectedPurpose) return list;
    list.push({ targetStep: 1, label: selectedPurpose.label });

    if (!scopeId) return list;
    const s = SCOPE_OPTIONS.find((o) => o.id === scopeId);
    if (!s) return list;
    list.push({ targetStep: 2, label: s.label });

    if (!designId) return list;
    const d = DESIGN_OPTIONS.find((o) => o.id === designId);
    if (!d) return list;
    list.push({ targetStep: 3, label: d.label });

    if (step > 4) {
      list.push({
        targetStep: 4,
        label:
          featureIds.length > 0
            ? `追加機能 ${featureIds.length}件`
            : "追加機能なし",
      });
    }
    return list;
  }, [selectedPurpose, scopeId, designId, featureIds.length, step]);

  return (
    <div className="p-estimate__box" ref={containerRef}>
      {/* プログレスバー */}
      <div className="p-estimate__progress">
        <div
          className={`p-estimate__step-badge ${
            step > TOTAL_STEPS ? "is-result" : ""
          }`}
        >
          {step <= TOTAL_STEPS ? (
            <>
              <span className="p-estimate__step-label">STEP</span>
              <span className="p-estimate__step-count">
                <strong>{step}</strong>
                <span>/{TOTAL_STEPS}</span>
              </span>
            </>
          ) : (
            <>
              <span className="p-estimate__step-label">RESULT</span>
              <span className="p-estimate__step-done" aria-hidden="true">
                ✓
              </span>
            </>
          )}
        </div>

        <div className="p-estimate__progress-body">
          <span className="p-estimate__progress-text">
            {step <= TOTAL_STEPS
              ? "質問に答えるだけで概算お見積りをご提案します"
              : "シミュレーション結果をご案内します"}
          </span>
          <div
            className="p-estimate__bar"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="p-estimate__bar-fill"
              style={{ width: `${step === 1 ? 10 : progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 選択済み条件チップ */}
      {breadcrumbs.length > 0 && step <= TOTAL_STEPS && (
        <div className="p-estimate__crumbs" aria-label="選択済みの条件">
          {breadcrumbs.map((crumb) => (
            <button
              key={crumb.targetStep}
              type="button"
              className="p-estimate__crumb"
              onClick={() => goToStep(crumb.targetStep)}
              title={`STEP ${crumb.targetStep} に戻って変更する`}
            >
              <span className="p-estimate__crumb-step">Q{crumb.targetStep}</span>
              <span className="p-estimate__crumb-label">{crumb.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* 紙芝居風スライド用ビューポート */}
      <div className="p-estimate__viewport">
        {/* STEP 1: 目的 */}
        {step === 1 && (
          <div className={`p-estimate__stage is-${direction}`} key="step-1">
            <h2 className="p-estimate__question">
              今回のご相談内容に近いものをお選びください
            </h2>
            <p className="p-estimate__lead">
              選んだ内容に合わせて、次の質問が自動で切り替わります。
            </p>

            <div className="p-estimate__grid">
              {PURPOSE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`p-estimate__card ${
                    purposeId === option.id ? "is-selected" : ""
                  }`}
                  onClick={() => handleSelectPurpose(option.id as PurposeId)}
                >
                  {option.badge && <BadgeBubble label={option.badge} />}
                  <div className="p-estimate__card-head">
                    <span className="p-estimate__card-title">{option.label}</span>
                  </div>
                  <p className="p-estimate__card-desc">{option.description}</p>
                  <span className="p-estimate__card-arrow" aria-hidden="true">
                    選択して次へ →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: 規模感・範囲（ルート別分岐） */}
        {step === 2 && (
          <div className={`p-estimate__stage is-${direction}`} key="step-2">
            <h2 className="p-estimate__question">
              {SCOPE_STEP_META[route].question}
            </h2>
            <p className="p-estimate__lead">{SCOPE_STEP_META[route].lead}</p>

            <div className="p-estimate__grid">
              {availableScopes.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`p-estimate__card ${
                    scopeId === option.id ? "is-selected" : ""
                  }`}
                  onClick={() => handleSelectScope(option.id)}
                >
                  {option.badge && <BadgeBubble label={option.badge} />}
                  <div className="p-estimate__card-head">
                    <span className="p-estimate__card-title">{option.label}</span>
                  </div>
                  <p className="p-estimate__card-desc">{option.description}</p>
                  <div className="p-estimate__card-foot">
                    <span className="p-estimate__card-price">
                      目安 {formatYen(option.price)}〜（税抜）
                    </span>
                    <span className="p-estimate__card-arrow" aria-hidden="true">
                      次へ →
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-estimate__nav">
              <button
                type="button"
                className="p-estimate__back"
                onClick={() => goToStep(1)}
              >
                ← 前の質問に戻る
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: デザイン・素材状況 */}
        {step === 3 && (
          <div className={`p-estimate__stage is-${direction}`} key="step-3">
            <h2 className="p-estimate__question">
              デザインや素材（原稿・写真）のご用意状況はいかがですか？
            </h2>
            <p className="p-estimate__lead">
              まだ何も決まっていなくても大丈夫です。今の状況に近いものをお選びください。
            </p>

            <div className="p-estimate__grid is-single">
              {DESIGN_OPTIONS.map((option) => {
                const price = getOptionPrice(option, route);
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`p-estimate__card ${
                      designId === option.id ? "is-selected" : ""
                    }`}
                    onClick={() => handleSelectDesign(option.id)}
                  >
                    {option.badge && <BadgeBubble label={option.badge} />}
                    <div className="p-estimate__card-head">
                      <span className="p-estimate__card-title">
                        {option.label}
                      </span>
                    </div>
                    <p className="p-estimate__card-desc">{option.description}</p>
                    <div className="p-estimate__card-foot">
                      <span className="p-estimate__card-price">
                        {price === 0
                          ? "+0円（デザイン支給）"
                          : `+${formatYen(price)}（税抜）`}
                      </span>
                      <span className="p-estimate__card-arrow" aria-hidden="true">
                        次へ →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-estimate__nav">
              <button
                type="button"
                className="p-estimate__back"
                onClick={() => goToStep(2)}
              >
                ← 前の質問に戻る
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: 取り入れたい機能（複数選択可） */}
        {step === 4 && (
          <div className={`p-estimate__stage is-${direction}`} key="step-4">
            <h2 className="p-estimate__question">
              取り入れたい機能や仕組みはありますか？（複数選択可）
            </h2>
            <p className="p-estimate__lead">
              気になるものをいくつでもお選びください。未選択のまま次へ進むこともできます。
            </p>

            <div className="p-estimate__grid">
              {availableFeatures.map((option) => {
                const checked = featureIds.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    className={`p-estimate__card is-checkable ${
                      checked ? "is-selected" : ""
                    }`}
                    onClick={() => handleToggleFeature(option.id)}
                  >
                    {option.badge && <BadgeBubble label={option.badge} />}
                    <div className="p-estimate__card-head">
                      <span className="p-estimate__check-box" aria-hidden="true">
                        {checked ? "✓" : ""}
                      </span>
                      <span className="p-estimate__card-title">
                        {option.label}
                      </span>
                    </div>
                    <p className="p-estimate__card-desc">{option.description}</p>
                    <div className="p-estimate__card-foot">
                      <span className="p-estimate__card-price">
                        +{formatYen(option.price)}（税抜）
                      </span>
                      <span className="p-estimate__card-status">
                        {checked ? "選択中" : "追加する"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-estimate__nav is-between">
              <button
                type="button"
                className="p-estimate__back"
                onClick={() => goToStep(3)}
              >
                ← 前の質問に戻る
              </button>
              <button
                type="button"
                className="c-btn"
                onClick={() => goToStep(5)}
              >
                {featureIds.length > 0
                  ? `${featureIds.length}件を選択して次へ`
                  : "機能を追加せず次へ"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: 公開時期 */}
        {step === 5 && (
          <div className={`p-estimate__stage is-${direction}`} key="step-5">
            <h2 className="p-estimate__question">
              最後に、ご希望の公開時期を教えてください
            </h2>
            <p className="p-estimate__lead">
              選択すると、すぐにお見積り結果とおすすめ構成をご提案します。
            </p>

            <div className="p-estimate__grid is-single">
              {TIMELINE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`p-estimate__card ${
                    timelineId === option.id ? "is-selected" : ""
                  }`}
                  onClick={() => handleSelectTimeline(option.id)}
                >
                  <div className="p-estimate__card-head">
                    <span className="p-estimate__card-title">{option.label}</span>
                  </div>
                  <p className="p-estimate__card-desc">{option.description}</p>
                  <div className="p-estimate__card-foot">
                    <span className="p-estimate__card-price">
                      {option.price === 0
                        ? "+0円"
                        : `+${formatYen(option.price)}（税抜・目安）`}
                    </span>
                    <span className="p-estimate__card-arrow" aria-hidden="true">
                      結果を見る →
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-estimate__nav">
              <button
                type="button"
                className="p-estimate__back"
                onClick={() => goToStep(4)}
              >
                ← 前の質問に戻る
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: 診断結果（万一未選択がある場合のフォールバック） */}
        {step === 6 && !result && (
          <div className="p-estimate__stage is-idle" key="step-fallback">
            <h2 className="p-estimate__question">
              未選択の項目があります
            </h2>
            <p className="p-estimate__lead">
              条件を変更されたため、未入力のステップがあります。最初から再度お選びください。
            </p>
            <div className="p-estimate__nav">
              <button
                type="button"
                className="c-btn"
                onClick={handleReset}
              >
                最初からやり直す
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: 診断結果 */}
        {step === 6 && result && (
          <div className={`p-estimate__result is-${direction}`} key="step-result">
            <div className="p-estimate__result-hero">
              <span className="p-estimate__result-tag">ご提案プラン</span>
              <h2 className="p-estimate__result-plan">{result.planName}</h2>
              <p className="p-estimate__result-catch">{result.planCatch}</p>

              <div className="p-estimate__result-metrics">
                <div className="p-estimate__metric is-price">
                  <span className="p-estimate__metric-label">
                    概算お見積り（税抜目安）
                  </span>
                  <p className="p-estimate__metric-value">
                    <strong>{result.totalPrice.toLocaleString("ja-JP")}</strong>
                    <span>円〜</span>
                  </p>
                  <span className="p-estimate__metric-sub">
                    税込目安：{formatYen(result.totalPriceWithTax)}〜
                  </span>
                </div>

                <div className="p-estimate__metric">
                  <span className="p-estimate__metric-label">制作期間の目安</span>
                  <p className="p-estimate__metric-period">
                    {result.estimatedPeriod}
                  </p>
                  <span className="p-estimate__metric-sub">
                    ヒアリング・公開準備を含む
                  </span>
                </div>
              </div>
            </div>

            {/* 内訳テーブル */}
            <div className="p-estimate__breakdown">
              <h3 className="p-estimate__breakdown-title">
                選択された内容と金額内訳（税抜）
              </h3>
              <ul className="p-estimate__breakdown-list">
                {result.items.map((item, idx) => (
                  <li key={`${item.category}-${idx}`} className="p-estimate__breakdown-row">
                    <div className="p-estimate__breakdown-info">
                      <span className="p-estimate__breakdown-cat">
                        {item.category}
                      </span>
                      <span className="p-estimate__breakdown-name">
                        {item.label}
                      </span>
                      {item.note && (
                        <span className="p-estimate__breakdown-note">
                          {item.note}
                        </span>
                      )}
                    </div>
                    <span className="p-estimate__breakdown-price">
                      {item.price === 0
                        ? "0円"
                        : `${formatYen(item.price)}（税抜）`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="p-estimate__disclaimer">
                上記は標準的な構成に基づく概算金額です。ご予算に合わせた機能調整や段階的な制作も承っておりますので、
                <br />
                まずはお気軽にご相談ください。
              </p>
            </div>

            {/* お問い合わせ導線 */}
            <div className="p-estimate__cta">
              <p className="p-estimate__cta-lead">
                お問い合わせフォームへ進むと、<strong>選んだ条件と見積り内訳が自動入力</strong>されます。
              </p>
              <div className="p-estimate__cta-actions">
                <button
                  type="button"
                  className="c-btn p-estimate__cta-primary"
                  onClick={handleProceedToContact}
                >
                  この内容で無料相談・詳細見積りを依頼する
                </button>
              </div>
              <div className="p-estimate__cta-sub">
                <button
                  type="button"
                  className="p-estimate__sub-btn is-print"
                  onClick={() => setShowPrintSheet(true)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9V2h12v7" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  <span>社内検討用の概算見積書（印刷 / PDF）</span>
                </button>
                <button
                  type="button"
                  className="p-estimate__sub-btn"
                  onClick={handleCopySummary}
                >
                  {copied ? "✓ 見積り内容をコピーしました" : "見積り内容をテキストコピー"}
                </button>
                <button
                  type="button"
                  className="p-estimate__sub-btn"
                  onClick={() => goToStep(5)}
                >
                  1つ前の質問に戻る
                </button>
                <button
                  type="button"
                  className="p-estimate__sub-btn"
                  onClick={handleReset}
                >
                  最初からやり直す
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showPrintSheet && result && (
        <EstimatePrintSheet
          result={result}
          timelineLabel={selectedTimelineLabel}
          onClose={() => setShowPrintSheet(false)}
        />
      )}
    </div>
  );
}
