"use client";
import { useEffect } from "react";
export function useSectionMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.animate(
            [
              { transform: "translateY(22px)", opacity: 0.4 },
              { transform: "translateY(0)", opacity: 1 },
            ],
            { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" },
          );
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}
