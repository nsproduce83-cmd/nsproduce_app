"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function CommonScript() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);

    // 監視済み要素をDOMのclassではなくメモリ上で管理（Hydrationエラー防止）
    const observedSet = new WeakSet<Element>();
    let observer: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    // ハイドレーション完了後の次の描画フレームで開始
    const rafId = requestAnimationFrame(() => {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: "0px 0px -15% 0px",
          threshold: 0,
        }
      );

      const registerTargets = () => {
        const targets = document.querySelectorAll(".js-fade");
        targets.forEach((target) => {
          if (!observedSet.has(target)) {
            observedSet.add(target);
            observer?.observe(target);
          }
        });
      };

      registerTargets();

      mutationObserver = new MutationObserver(() => {
        registerTargets();
      });

      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [pathname]);

  return null;
}
