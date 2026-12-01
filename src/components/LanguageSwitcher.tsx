import { Globe } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { lang, setLang } = useI18n();

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setLang(lang === 'pt-BR' ? 'en' : 'pt-BR')}
        title={lang === 'pt-BR' ? 'Switch to English' : 'Mudar para Português (BR)'}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Globe className="h-3.5 w-3.5 text-indigo-500" />
        {lang === 'pt-BR' ? 'PT' : 'EN'}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 text-xs dark:border-slate-800 dark:bg-slate-800/80"
    >
      <button
        type="button"
        onClick={() => setLang('pt-BR')}
        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
          lang === 'pt-BR'
            ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
      >
        🇧🇷 PT-BR
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
          lang === 'en'
            ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
      >
        🇺🇸 EN
      </button>
    </div>
  );
}
