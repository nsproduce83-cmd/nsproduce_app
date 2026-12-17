"use client";

import React, { useEffect, useState } from "react";
import { useDocumentInfo, useFormFields } from "@payloadcms/ui";

const FOOTER_PREVIEW = `--------------------------------------------------
※このメールは送信専用アドレスから配信されているため、
　このメールに直接返信することはできません。
お手数ですが、再度お問い合わせされる際は下記のお問い合わせフォームからお願いいたします。
https://www.nsproduce.com/contact

NSproduce【フリーランスのWEB制作｜CMS構築】
https://www.nsproduce.com/`;

export const InquiryReplyBox: React.FC = () => {
  const { id } = useDocumentInfo();
  const name = useFormFields(([fields]) => String(fields.name?.value || ""));
  const email = useFormFields(([fields]) => String(fields.email?.value || ""));

  const [subject, setSubject] = useState(
    "Re: お問い合わせありがとうございます【NSproduce】"
  );
  const [body, setBody] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!initialized && name) {
      setBody(`${name} 様\n\nお問い合わせいただき、誠にありがとうございます。\n`);
      setInitialized(true);
    }
  }, [name, initialized]);

  if (!id) {
    return null;
  }

  const handleSend = async () => {
    setResult(null);

    if (!subject.trim() || !body.trim()) {
      setResult({
        type: "error",
        text: "件名と返信本文を入力してください。",
      });
      return;
    }

    const ok = window.confirm(
      `${name || email} 様（${email}）宛てに返信メールを送信しますか？`
    );
    if (!ok) return;

    setIsSending(true);
    try {
      const res = await fetch(`/api/inquiries/${id}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          subject: subject.trim(),
          body: body.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResult({
          type: "error",
          text: data.error || "メール送信に失敗しました。",
        });
        setIsSending(false);
        return;
      }

      setResult({
        type: "success",
        text: "返信メールを送信し、返信履歴に保存しました。画面を更新します...",
      });
      setTimeout(() => {
        window.location.reload();
      }, 900);
    } catch {
      setResult({
        type: "error",
        text: "通信エラーが発生しました。",
      });
      setIsSending(false);
    }
  };

  return (
    <div className="nsp-reply-box">
      <div className="nsp-reply-box__head">
        <span className="nsp-reply-box__badge">MAIL REPLY</span>
        <h3 className="nsp-reply-box__title">お客様へ返信メールを送信</h3>
        <p className="nsp-reply-box__to">
          送信先：{name ? `${name} 様 ` : ""}
          <code>{email}</code>
        </p>
      </div>

      <div className="nsp-reply-box__field">
        <label htmlFor="nsp-reply-subject" className="nsp-reply-box__label">
          件名
        </label>
        <input
          id="nsp-reply-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={isSending}
          className="nsp-reply-box__input"
        />
      </div>

      <div className="nsp-reply-box__field">
        <label htmlFor="nsp-reply-body" className="nsp-reply-box__label">
          返信本文
        </label>
        <textarea
          id="nsp-reply-body"
          rows={7}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={isSending}
          placeholder="返信内容を入力してください..."
          className="nsp-reply-box__textarea"
        />
      </div>

      <div className="nsp-reply-box__footer-preview">
        <p className="nsp-reply-box__footer-label">
          以下の案内文・署名が末尾に自動で付与されます
        </p>
        <pre className="nsp-reply-box__footer-code">{FOOTER_PREVIEW}</pre>
      </div>

      {result && (
        <p
          className={`nsp-reply-box__msg nsp-reply-box__msg--${result.type}`}
          role="status"
        >
          {result.text}
        </p>
      )}

      <div className="nsp-reply-box__actions">
        <button
          type="button"
          onClick={handleSend}
          disabled={isSending}
          className="nsp-reply-box__submit"
        >
          {isSending ? "送信中..." : "返信メールを送信する"}
        </button>
      </div>
    </div>
  );
};

export default InquiryReplyBox;
