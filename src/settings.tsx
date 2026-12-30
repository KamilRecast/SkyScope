import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { STRINGS, type Lang, type Strings } from "./lib/i18n";
import { loadSetting, storeSetting } from "./lib/storage";

export type Unit = "C" | "F";

interface Settings {
  lang: Lang;
  t: Strings;
  unit: Unit;
  setLang: (lang: Lang) => void;
  setUnit: (unit: Unit) => void;
  /** 7.4 -> "7°" in the chosen unit, with a real minus sign below zero. */
  degrees: (celsius: number) => string;
}

const Context = createContext<Settings | null>(null);

export function useSettings(): Settings {
  const settings = useContext(Context);
  if (!settings) throw new Error("useSettings needs a SettingsProvider");
  return settings;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() =>
    loadSetting("lang", ["en", "pl"], navigator.language.toLowerCase().startsWith("pl") ? "pl" : "en"),
  );
  const [unit, setUnit] = useState<Unit>(() => loadSetting("unit", ["C", "F"], "C"));

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const settings: Settings = {
    lang,
    t: STRINGS[lang],
    unit,
    setLang: (next) => {
      setLang(next);
      storeSetting("lang", next);
    },
    setUnit: (next) => {
      setUnit(next);
      storeSetting("unit", next);
    },
    degrees: (celsius) => `${Math.round(unit === "C" ? celsius : celsius * 1.8 + 32)}°`.replace("-", "\u2212"),
  };
  return <Context.Provider value={settings}>{children}</Context.Provider>;
}
