import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Difficulty, Language, SummaryStyle, TaskPriority } from '../types/study';

interface I18nContextValue {
  lang: Language;
  locale: string;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  tx: (pt: string, en: string) => string;
  difficultyLabel: (d: Difficulty) => string;
  summaryStyleLabel: (s: SummaryStyle) => string;
  priorityLabel: (p: TaskPriority) => string;
  weekdaysShort: string[];
  studyGoals: string[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const LEVEL_TITLES_I18N: Record<Language, string[]> = {
  'pt-BR': [
    'Iniciante Curioso',
    'Aprendiz Consistente',
    'Estudante Estrategista',
    'Especialista Focado',
    'Mestre Acadêmico',
    'Lenda do Conhecimento',
  ],
  en: [
    'Curious Beginner',
    'Consistent Learner',
    'Strategic Student',
    'Focused Specialist',
    'Academic Master',
    'Knowledge Legend',
  ],
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useLocalStorage<Language>('studyai:language:v1', 'pt-BR');

  const setLang = useCallback(
    (next: Language) => {
      setLangState(next);
    },
    [setLangState],
  );

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'pt-BR' ? 'en' : 'pt-BR'));
  }, [setLangState]);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title =
      lang === 'en' ? 'StudyAI — AI Study Assistant' : 'StudyAI — Assistente de Estudos';
  }, [lang]);

  const tx = useCallback(
    (pt: string, en: string) => (lang === 'en' ? en : pt),
    [lang],
  );

  const difficultyLabel = useCallback(
    (d: Difficulty) => {
      if (lang === 'en') {
        return d === 'facil' ? 'Easy' : d === 'medio' ? 'Medium' : 'Hard';
      }
      return d === 'facil' ? 'Fácil' : d === 'medio' ? 'Médio' : 'Difícil';
    },
    [lang],
  );

  const summaryStyleLabel = useCallback(
    (s: SummaryStyle) => {
      if (lang === 'en') {
        return s === 'bullets'
          ? 'Key Bullet Points'
          : s === 'feynman'
            ? 'Feynman Style'
            : 'Concept Map';
      }
      return s === 'bullets'
        ? 'Tópicos-chave'
        : s === 'feynman'
          ? 'Estilo Feynman'
          : 'Mapa de Conceitos';
    },
    [lang],
  );

  const priorityLabel = useCallback(
    (p: TaskPriority) => {
      if (lang === 'en') {
        return p === 'alta' ? 'High' : p === 'media' ? 'Medium' : 'Low';
      }
      return p === 'alta' ? 'Alta' : p === 'media' ? 'Média' : 'Baixa';
    },
    [lang],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      locale: lang === 'en' ? 'en-US' : 'pt-BR',
      setLang,
      toggleLang,
      tx,
      difficultyLabel,
      summaryStyleLabel,
      priorityLabel,
      weekdaysShort:
        lang === 'en'
          ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
          : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      studyGoals:
        lang === 'en'
          ? [
              'University / College',
              'College Entrance & SAT/ENEM',
              'Civil Service / Competitive Exams',
              'Programming & Tech Career',
              'Graduate Studies & Research',
              'Self-Directed Learning',
            ]
          : [
              'Graduação / Faculdade',
              'Vestibular & ENEM',
              'Concursos Públicos',
              'Programação & Tecnologia',
              'Pós-graduação & Pesquisa',
              'Estudo Autodidata',
            ],
    }),
    [lang, setLang, toggleLang, tx, difficultyLabel, summaryStyleLabel, priorityLabel],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
