"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { translations, Translations, Lang } from "@/lib/translations";

interface LanguageContextType {
  lang: Lang;
  toggle: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "nl",
  toggle: () => {},
  t: translations.nl,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("nl");

  useEffect(() => {
    const stored = localStorage.getItem("lang") as Lang | null;
    if (stored === "en" || stored === "nl") setLang(stored);
  }, []);

  const toggle = () => {
    setLang((prev) => {
      const next = prev === "nl" ? "en" : "nl";
      localStorage.setItem("lang", next);
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={{ lang, toggle, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
