"use client";

import { useEffect, useState } from "react";
import { toggleNewsLikeAction } from "@/app/(frontend)/news/[id]/actions";

type Props = {
  newsId: number;
  initialLikes: number;
};

export default function NewsLikeButton({ newsId, initialLikes }: Props) {
  const storageKey = `nsp_news_liked:${newsId}`;
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(Math.max(0, initialLikes));
  const [isPending, setIsPending] = useState(false);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "1") {
        setLiked(true);
      }
    } catch {
      // localStorage 利用不可環境では未いいね扱い
    }
  }, [storageKey]);

  const handleClick = async () => {
    if (isPending) return;

    const nextLiked = !liked;
    const prevLikes = likes;
    const optimisticLikes = Math.max(0, prevLikes + (nextLiked ? 1 : -1));

    setIsPending(true);
    setLiked(nextLiked);
    setLikes(optimisticLikes);

    if (nextLiked) {
      setPopping(true);
      setTimeout(() => setPopping(false), 450);
    }

    try {
      if (nextLiked) {
        window.localStorage.setItem(storageKey, "1");
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch {
      // noop
    }

    try {
      const res = await toggleNewsLikeAction(
        newsId,
        nextLiked ? "like" : "unlike"
      );
      if (res.success && typeof res.likes === "number") {
        setLikes(res.likes);
      } else {
        // 失敗時はロールバック
        setLiked(!nextLiked);
        setLikes(prevLikes);
        try {
          if (nextLiked) {
            window.localStorage.removeItem(storageKey);
          } else {
            window.localStorage.setItem(storageKey, "1");
          }
        } catch {
          // noop
        }
      }
    } catch {
      setLiked(!nextLiked);
      setLikes(prevLikes);
      try {
        if (nextLiked) {
          window.localStorage.removeItem(storageKey);
        } else {
          window.localStorage.setItem(storageKey, "1");
        }
      } catch {
        // noop
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="c-news-like">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={liked}
        className={`c-news-like__btn ${liked ? "is-liked" : ""} ${
          popping ? "is-popping" : ""
        }`}
      >
        <span className="c-news-like__icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </span>
        <span className="c-news-like__label">
          {liked ? "いいねしました！" : "この記事にいいね"}
        </span>
        <span className="c-news-like__count" aria-label={`いいね数 ${likes}件`}>
          {likes.toLocaleString("ja-JP")}
        </span>
      </button>
    </div>
  );
}
