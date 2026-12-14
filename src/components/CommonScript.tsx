"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function CommonScript() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);

    const observedSet = new WeakSet<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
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
          observer.observe(target);
        }
      });
    };

    registerTargets();

    const mutationObserver = new MutationObserver(() => {
      registerTargets();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
