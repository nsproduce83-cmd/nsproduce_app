"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { formatYen, type EstimateResult } from "./estimateData";

type Props = {
  result: EstimateResult;
  timelineLabel: string;
  onClose: () => void;
};

function formatJapaneseDate(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function generateReferenceNo(date: Date, totalPrice: number): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const suffix = String(Math.floor(totalPrice / 1000) % 10000).padStart(4, "0");
  return `EST-${y}${m}${d}-${suffix}`;
}

export default function EstimatePrintSheet({
  result,
  timelineLabel,
  onClose,
}: Props) {
  const [recipient, setRecipient] = useState("");
  const [memo, setMemo] = useState("");

  const { issuedDate, referenceNo } = useMemo(() => {
    const now = new Date();
    return {
      issuedDate: formatJapaneseDate(now),
      referenceNo: generateReferenceNo(now, result.totalPrice),
    };
  }, [result.totalPrice]);

  const taxAmount = result.totalPriceWithTax - result.totalPrice;

  // モーダル表示中は印刷用クラスを body に付与し、Escape キーで閉じる
  useEffect(() => {
    document.body.classList.add("is-printing-estimate");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("is-printing-estimate");
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="p-estimate-print-portal"
      role="dialog"
      aria-modal="true"
      aria-label="社内検討用 概算御見積書プレビュー"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="p-estimate-modal">
        {/* 操作バー（印刷時は非表示） */}
        <div className="p-estimate-modal__bar">
          <div className="p-estimate-modal__bar-head">
            <div>
              <h3 className="p-estimate-modal__bar-title">
                社内検討用 概算御見積書（A4印刷 / PDF保存）
              </h3>
              <p className="p-estimate-modal__bar-sub">
                印刷画面で送信先を「PDFに保存」にすると、そのまま社内共有用ファイルとして保存できます。
              </p>
            </div>
            <div className="p-estimate-modal__bar-actions">
              <button
                type="button"
                className="c-btn p-estimate-modal__print-btn"
                onClick={handlePrint}
              >
                印刷 / PDFとして保存
              </button>
              <button
                type="button"
                className="p-estimate-modal__close-btn"
                onClick={onClose}
                aria-label="プレビューを閉じる"
              >
                閉じる
              </button>
            </div>
          </div>

          <div className="p-estimate-modal__inputs">
            <label className="p-estimate-modal__field">
              <span>宛名（任意・会社名や部署名など）</span>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="例：株式会社サンプル 広報部"
                maxLength={60}
              />
            </label>
            <label className="p-estimate-modal__field">
              <span>社内共有メモ（任意・備考欄に反映）</span>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="例：来期リニューアル予算の社内検討用"
                maxLength={120}
              />
            </label>
          </div>
        </div>

        {/* A4 見積書シート本体 */}
        <div className="p-estimate-modal__scroll">
          <article className="p-estimate-sheet">
            <header className="p-estimate-sheet__header">
              <div>
                <p className="p-estimate-sheet__kicker">
                  社内ご検討用シミュレーション資料
                </p>
                <h2 className="p-estimate-sheet__title">概算御見積書</h2>
              </div>
              <dl className="p-estimate-sheet__meta">
                <div>
                  <dt>発行日</dt>
                  <dd>{issuedDate}</dd>
                </div>
                <div>
                  <dt>参考番号</dt>
                  <dd>{referenceNo}</dd>
                </div>
              </dl>
            </header>

            <div className="p-estimate-sheet__parties">
              <div className="p-estimate-sheet__client">
                <p className="p-estimate-sheet__recipient">
                  {recipient.trim() ? (
                    <>
                      <span>{recipient.trim()}</span>
                      <small>御中</small>
                    </>
                  ) : (
                    <>
                      <span>ご担当者様</span>
                      <small>（社内ご検討用）</small>
                    </>
                  )}
                </p>
                <p className="p-estimate-sheet__lead">
                  下記の通り、Webサイト制作の概算お見積りをご案内いたします。
                </p>

                <div className="p-estimate-sheet__total-box">
                  <span className="p-estimate-sheet__total-label">
                    概算御見積金額（税込目安）
                  </span>
                  <p className="p-estimate-sheet__total-value">
                    <strong>
                      ¥{result.totalPriceWithTax.toLocaleString("ja-JP")}
                    </strong>
                    <span>〜</span>
                  </p>
                  <p className="p-estimate-sheet__total-sub">
                    税抜金額：{formatYen(result.totalPrice)}〜 ／ 消費税（10%）：
                    {formatYen(taxAmount)}
                  </p>
                </div>
              </div>

              <div className="p-estimate-sheet__issuer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo.svg"
                  alt="NSproduce"
                  className="p-estimate-sheet__logo"
                />
                <p className="p-estimate-sheet__issuer-name">
                  NSproduce（エヌエスプロデュース）
                </p>
                <p className="p-estimate-sheet__issuer-desc">
                  フリーランスのWEB制作・CMS構築
                  <br />
                  URL：https://www.nsproduce.com/
                  <br />
                  ご相談：https://www.nsproduce.com/contact
                </p>
              </div>
            </div>

            <div className="p-estimate-sheet__summary">
              <div>
                <span>ご提案プラン</span>
                <strong>{result.planName}</strong>
              </div>
              <div>
                <span>制作期間の目安</span>
                <strong>{result.estimatedPeriod}</strong>
              </div>
              <div>
                <span>ご希望公開時期</span>
                <strong>{timelineLabel}</strong>
              </div>
            </div>

            {/* 明細テーブル */}
            <table className="p-estimate-sheet__table">
              <thead>
                <tr>
                  <th className="is-no">No.</th>
                  <th className="is-cat">区分</th>
                  <th className="is-item">項目・内容</th>
                  <th className="is-qty">数量</th>
                  <th className="is-price">金額（税抜）</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((item, idx) => (
                  <tr key={`${item.category}-${idx}`}>
                    <td className="is-no">{idx + 1}</td>
                    <td className="is-cat">{item.category}</td>
                    <td className="is-item">
                      <span className="p-estimate-sheet__item-name">
                        {item.label}
                      </span>
                      {item.note && (
                        <span className="p-estimate-sheet__item-note">
                          {item.note}
                        </span>
                      )}
                    </td>
                    <td className="is-qty">1式</td>
                    <td className="is-price">
                      {item.price === 0 ? "0円" : formatYen(item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={4}>小計（税抜）</th>
                  <td className="is-price">{formatYen(result.totalPrice)}</td>
                </tr>
                <tr>
                  <th colSpan={4}>消費税（10%）</th>
                  <td className="is-price">{formatYen(taxAmount)}</td>
                </tr>
                <tr className="is-grand">
                  <th colSpan={4}>概算合計金額（税込目安）</th>
                  <td className="is-price">
                    {formatYen(result.totalPriceWithTax)}〜
                  </td>
                </tr>
              </tfoot>
            </table>

            <div className="p-estimate-sheet__notes">
              <h4>備考・ご注意事項</h4>
              {memo.trim() && (
                <p className="p-estimate-sheet__memo">
                  <strong>【社内メモ】</strong>
                  {memo.trim()}
                </p>
              )}
              <ul>
                <li>
                  本書は Web 上のお見積りシミュレーターにより自動算出された社内ご検討用の概算資料です。正式なお見積りはヒアリングのうえ別途発行いたします。
                </li>
                <li>
                  ページ数・機能要件・デザイン範囲のご調整や、ご予算に合わせた段階的な制作にも柔軟に対応しております。
                </li>
                <li>
                  ドメイン・サーバー費用等の実費は上記に含まれておりません。詳細はお問い合わせフォームよりお気軽にご相談ください。
                </li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </div>,
    document.body
  );
}
