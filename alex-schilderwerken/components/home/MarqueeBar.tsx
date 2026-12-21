"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function MarqueeBar() {
  const { t } = useLanguage();
  const text = t.marquee.join("  ·  ") + "  ·  ";

  return (
    <div className="relative bg-card border-y border-border overflow-hidden py-3.5 select-none">
      <div className="absolute left-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-r from-card to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-l from-card to-transparent pointer-events-none" />
      <div className="flex whitespace-nowrap animate-marquee" aria-hidden>
        <span className="text-muted/70 text-[10px] font-semibold tracking-[0.22em]">
          {text}{text}{text}
        </span>
        <span className="text-muted/70 text-[10px] font-semibold tracking-[0.22em]" aria-hidden>
          {text}{text}{text}
        </span>
      </div>
    </div>
  );
}
