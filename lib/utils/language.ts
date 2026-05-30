import { useUIStore } from "@/lib/stores";

export type Language = "en" | "np";

export function useLanguage() {
  const { language, setLanguage } = useUIStore();

  function t(en: string, np: string): string {
    return language === "np" ? np : en;
  }

  function toggle() {
    setLanguage(language === "en" ? "np" : "en");
  }

  return { language, setLanguage, toggle, t };
}

export function getDirection(lang: Language): "ltr" | "rtl" {
  return "ltr";
}
