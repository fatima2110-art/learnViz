import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dictionaries, en as enDict } from './translations';

const STORAGE_KEY = 'ptb-lang';
const LanguageContext = createContext(null);

function applyDocumentLang(language) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language === 'ur' ? 'ur' : 'en';
  document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
}

function readInitial() {
  if (typeof window === 'undefined') return 'en';
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === 'ur' ? 'ur' : 'en';
  } catch {
    return 'en';
  }
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`,
  );
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readInitial);

  useEffect(() => {
    applyDocumentLang(language);
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* storage unavailable — ignore */
    }
  }, [language]);

  const setLanguage = useCallback((next) => {
    setLanguageState(next === 'ur' ? 'ur' : 'en');
  }, []);

  const t = useCallback(
    (key, vars) => {
      const dict = dictionaries[language] ?? enDict;
      const raw = dict[key] ?? enDict[key] ?? key;
      return interpolate(raw, vars);
    },
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: (key, vars) => interpolate(enDict[key] ?? key, vars),
    };
  }
  return ctx;
}

export default LanguageProvider;
