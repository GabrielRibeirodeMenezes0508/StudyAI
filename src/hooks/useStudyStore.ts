import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { seedState } from '../data/seedData';
import { LEVEL_TITLES_I18N } from '../i18n/I18nContext';
import type {
  ChatMessage,
  ExerciseAttempt,
  Flashcard,
  FlashcardRating,
  FocusSession,
  Language,
  Material,
  Settings,
  StudyState,
  StudyTask,
  Subject,
  Summary,
  TaskStatus,
} from '../types/study';

const STORAGE_PREFIX = 'studyai:state:v2';

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export function useStudyStore(userId = 'demo-user', lang: Language = 'pt-BR') {
  const storageKey = `${STORAGE_PREFIX}:${userId}`;
  const [rawState, setState] = useLocalStorage<StudyState>(storageKey, seedState);

  // Normaliza campos novos caso haja backup antigo
  const state: StudyState = useMemo(
    () => ({
      ...seedState,
      ...rawState,
      subjects: rawState.subjects ?? seedState.subjects,
      materials: rawState.materials ?? seedState.materials,
      summaries: rawState.summaries ?? seedState.summaries,
      attempts: rawState.attempts ?? seedState.attempts,
      flashcards: rawState.flashcards ?? seedState.flashcards,
      tasks: rawState.tasks ?? seedState.tasks,
      focusSessions: rawState.focusSessions ?? seedState.focusSessions,
      tutorHistory: rawState.tutorHistory ?? {},
      xpBonus: rawState.xpBonus ?? 0,
      settings: { ...seedState.settings, ...(rawState.settings ?? {}) },
    }),
    [rawState],
  );

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  // ---- Matérias ----
  const addSubject = useCallback(
    (data: Omit<Subject, 'id'>) => {
      const subject: Subject = { ...data, id: uid() };
      setState((s) => ({ ...s, subjects: [...(s.subjects ?? []), subject] }));
      return subject;
    },
    [setState],
  );

  const updateSubject = useCallback(
    (id: string, data: Partial<Subject>) => {
      setState((s) => ({
        ...s,
        subjects: (s.subjects ?? []).map((x) => (x.id === id ? { ...x, ...data } : x)),
      }));
    },
    [setState],
  );

  const deleteSubject = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        subjects: (s.subjects ?? []).filter((x) => x.id !== id),
        materials: (s.materials ?? []).filter((m) => m.subjectId !== id),
        flashcards: (s.flashcards ?? []).filter((f) => f.subjectId !== id),
      }));
    },
    [setState],
  );

  // ---- Materiais ----
  const addMaterial = useCallback(
    (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const material: Material = { ...data, id: uid(), createdAt: now, updatedAt: now };
      setState((s) => ({
        ...s,
        materials: [material, ...(s.materials ?? [])],
        xpBonus: (s.xpBonus ?? 0) + 25,
      }));
      return material;
    },
    [setState],
  );

  const updateMaterial = useCallback(
    (id: string, data: Partial<Material>) => {
      setState((s) => ({
        ...s,
        materials: (s.materials ?? []).map((m) =>
          m.id === id ? { ...m, ...data, updatedAt: new Date().toISOString() } : m,
        ),
      }));
    },
    [setState],
  );

  const deleteMaterial = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        materials: (s.materials ?? []).filter((m) => m.id !== id),
        summaries: (s.summaries ?? []).filter((x) => x.materialId !== id),
      }));
    },
    [setState],
  );

  // ---- Resumos ----
  const addSummary = useCallback(
    (data: Omit<Summary, 'id' | 'createdAt'>) => {
      const summary: Summary = { ...data, id: uid(), createdAt: new Date().toISOString() };
      setState((s) => ({
        ...s,
        summaries: [summary, ...(s.summaries ?? [])],
        xpBonus: (s.xpBonus ?? 0) + 30,
      }));
      return summary;
    },
    [setState],
  );

  const updateSummary = useCallback(
    (id: string, content: string) => {
      setState((s) => ({
        ...s,
        summaries: (s.summaries ?? []).map((x) => (x.id === id ? { ...x, content } : x)),
      }));
    },
    [setState],
  );

  const deleteSummary = useCallback(
    (id: string) => {
      setState((s) => ({ ...s, summaries: (s.summaries ?? []).filter((x) => x.id !== id) }));
    },
    [setState],
  );

  // ---- Tentativas de Quiz ----
  const addAttempt = useCallback(
    (data: Omit<ExerciseAttempt, 'id' | 'date'>) => {
      const attempt: ExerciseAttempt = { ...data, id: uid(), date: new Date().toISOString() };
      setState((s) => ({
        ...s,
        attempts: [attempt, ...(s.attempts ?? [])],
        xpBonus: (s.xpBonus ?? 0) + data.correct * 15,
      }));
      return attempt;
    },
    [setState],
  );

  // ---- Flashcards (SM-2 Spaced Repetition) ----
  const addFlashcards = useCallback(
    (items: Array<{ subjectId: string; materialId: string | null; front: string; back: string }>) => {
      const now = new Date().toISOString();
      const created: Flashcard[] = items.map((item) => ({
        id: `fc-${uid()}-${Math.random().toString(36).slice(2, 5)}`,
        subjectId: item.subjectId,
        materialId: item.materialId,
        front: item.front,
        back: item.back,
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        nextReviewAt: now,
        lastReviewedAt: null,
      }));
      setState((s) => ({
        ...s,
        flashcards: [...created, ...(s.flashcards ?? [])],
        xpBonus: (s.xpBonus ?? 0) + created.length * 10,
      }));
      return created;
    },
    [setState],
  );

  const reviewFlashcard = useCallback(
    (id: string, rating: FlashcardRating) => {
      const xpGain = rating === 'facil' ? 20 : rating === 'bom' ? 15 : rating === 'dificil' ? 10 : 5;
      setState((s) => {
        const updated = (s.flashcards ?? []).map((card) => {
          if (card.id !== id) return card;
          let { repetitions, intervalDays, easeFactor } = card;
          if (rating === 'errei') {
            repetitions = 0;
            intervalDays = 0;
            easeFactor = Math.max(1.3, easeFactor - 0.2);
          } else if (rating === 'dificil') {
            repetitions += 1;
            intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
            easeFactor = Math.max(1.3, easeFactor - 0.15);
          } else if (rating === 'bom') {
            repetitions += 1;
            intervalDays =
              repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(intervalDays * easeFactor);
          } else {
            repetitions += 1;
            intervalDays =
              repetitions === 1 ? 4 : Math.round(Math.max(2, intervalDays) * easeFactor * 1.3);
            easeFactor = Math.min(3.2, easeFactor + 0.15);
          }

          const next = new Date();
          next.setDate(next.getDate() + intervalDays);

          return {
            ...card,
            repetitions,
            intervalDays,
            easeFactor,
            lastReviewedAt: new Date().toISOString(),
            nextReviewAt: next.toISOString(),
          };
        });

        return {
          ...s,
          flashcards: updated,
          xpBonus: (s.xpBonus ?? 0) + xpGain,
        };
      });
    },
    [setState],
  );

  const deleteFlashcard = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        flashcards: (s.flashcards ?? []).filter((f) => f.id !== id),
      }));
    },
    [setState],
  );

  // ---- Planejador Kanban ----
  const addTask = useCallback(
    (data: Omit<StudyTask, 'id' | 'createdAt'>) => {
      const task: StudyTask = { ...data, id: `tsk-${uid()}`, createdAt: new Date().toISOString() };
      setState((s) => ({ ...s, tasks: [task, ...(s.tasks ?? [])] }));
      return task;
    },
    [setState],
  );

  const updateTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      setState((s) => ({
        ...s,
        tasks: (s.tasks ?? []).map((t) => (t.id === id ? { ...t, status } : t)),
        xpBonus: status === 'done' ? (s.xpBonus ?? 0) + 20 : s.xpBonus ?? 0,
      }));
    },
    [setState],
  );

  const deleteTask = useCallback(
    (id: string) => {
      setState((s) => ({ ...s, tasks: (s.tasks ?? []).filter((t) => t.id !== id) }));
    },
    [setState],
  );

  // ---- Sessões Pomodoro ----
  const addFocusSession = useCallback(
    (data: Omit<FocusSession, 'id' | 'completedAt'>) => {
      const session: FocusSession = {
        ...data,
        id: `foc-${uid()}`,
        completedAt: new Date().toISOString(),
      };
      setState((s) => ({
        ...s,
        focusSessions: [session, ...(s.focusSessions ?? [])],
        xpBonus: (s.xpBonus ?? 0) + Math.max(15, Math.round(data.minutes * 1.6)),
      }));
      return session;
    },
    [setState],
  );

  // ---- Tutor IA Histórico ----
  const appendTutorMessages = useCallback(
    (contextKey: string, messages: ChatMessage[]) => {
      setState((s) => {
        const prev = s.tutorHistory?.[contextKey] ?? [];
        return {
          ...s,
          tutorHistory: {
            ...(s.tutorHistory ?? {}),
            [contextKey]: [...prev, ...messages],
          },
        };
      });
    },
    [setState],
  );

  const clearTutorHistory = useCallback(
    (contextKey: string) => {
      setState((s) => {
        const next = { ...(s.tutorHistory ?? {}) };
        delete next[contextKey];
        return { ...s, tutorHistory: next };
      });
    },
    [setState],
  );

  // ---- Configurações & Backup ----
  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
    },
    [setState],
  );

  const exportBackup = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importBackup = useCallback(
    (json: string) => {
      const parsed = JSON.parse(json) as StudyState;
      if (!parsed || !Array.isArray(parsed.materials) || !Array.isArray(parsed.subjects)) {
        throw new Error('Arquivo de backup inválido.');
      }
      setState({ ...seedState, ...parsed });
    },
    [setState],
  );

  const restoreSeed = useCallback(() => setState(seedState), [setState]);

  // ---- Estatísticas e Gamificação ----
  const stats = useMemo(() => {
    const totalMaterials = state.materials.length;
    const totalSummaries = state.summaries.length;
    const totalAnswered = state.attempts.reduce((acc, a) => acc + a.total, 0);
    const totalCorrect = state.attempts.reduce((acc, a) => acc + a.correct, 0);
    const avgAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    const nowMs = Date.now();
    const dueFlashcardsCount = state.flashcards.filter(
      (f) => new Date(f.nextReviewAt).getTime() <= nowMs,
    ).length;
    const masteredFlashcardsCount = state.flashcards.filter((f) => f.intervalDays >= 3).length;
    const totalFocusMinutes = state.focusSessions.reduce((acc, f) => acc + f.minutes, 0);

    // Cálculo de XP total e Nível
    const baseXp =
      totalMaterials * 25 +
      totalSummaries * 30 +
      totalCorrect * 15 +
      state.flashcards.length * 10 +
      totalFocusMinutes * 2 +
      (state.xpBonus ?? 0);

    const xpPerLevel = 250;
    const level = Math.floor(baseXp / xpPerLevel) + 1;
    const xpInLevel = baseXp % xpPerLevel;
    const levelProgressPct = Math.round((xpInLevel / xpPerLevel) * 100);
    const titles = LEVEL_TITLES_I18N[lang];
    const levelTitle = titles[Math.min(level - 1, titles.length - 1)];
    const en = lang === 'en';

    // Cálculo de Streak (dias únicos recentes com atividade)
    const activeDayKeys = new Set<string>();
    state.attempts.forEach((a) => activeDayKeys.add(a.date.slice(0, 10)));
    state.focusSessions.forEach((f) => activeDayKeys.add(f.completedAt.slice(0, 10)));
    state.summaries.forEach((s) => activeDayKeys.add(s.createdAt.slice(0, 10)));
    state.materials.forEach((m) => activeDayKeys.add(m.updatedAt.slice(0, 10)));

    let streakDays = 0;
    for (let i = 0; i < 30; i += 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (activeDayKeys.has(key)) {
        streakDays += 1;
      } else if (i > 0) {
        break;
      }
    }

    const achievements: AchievementItem[] = [
      {
        id: 'ach-library',
        title: en ? 'Dedicated Archivist' : 'Arquivista Dedicado',
        description: en ? 'Saved at least 3 study materials' : 'Cadastrou pelo menos 3 materiais de estudo',
        unlocked: totalMaterials >= 3,
      },
      {
        id: 'ach-summary',
        title: en ? 'Synthesis Master' : 'Mestre da Síntese',
        description: en ? 'Saved AI-generated summaries' : 'Salvou resumos estruturados com IA',
        unlocked: totalSummaries >= 2,
      },
      {
        id: 'ach-perfect',
        title: en ? 'Flawless Score' : 'Gabarito Impecável',
        description: en ? 'Scored 100% on a practice quiz' : 'Atingiu 100% de acerto em um simulado',
        unlocked: state.attempts.some((a) => a.percentage === 100),
      },
      {
        id: 'ach-memory',
        title: en ? 'Memory Guardian' : 'Guardião da Memória',
        description: en ? 'Mastered flashcards with 3+ day intervals' : 'Dominou flashcards com intervalo de 3+ dias',
        unlocked: masteredFlashcardsCount >= 2,
      },
      {
        id: 'ach-focus',
        title: en ? 'Unshakable Focus' : 'Foco Inabalável',
        description: en ? 'Completed 60+ minutes of Pomodoro focus' : 'Acumulou 60+ minutos de foco no Pomodoro',
        unlocked: totalFocusMinutes >= 60,
      },
    ];

    return {
      totalMaterials,
      totalSummaries,
      totalAnswered,
      totalCorrect,
      avgAccuracy,
      dueFlashcardsCount,
      masteredFlashcardsCount,
      totalFocusMinutes,
      totalXp: baseXp,
      level,
      xpInLevel,
      xpPerLevel,
      levelProgressPct,
      levelTitle,
      streakDays,
      achievements,
    };
  }, [state, lang]);

  return {
    state,
    stats,
    addSubject,
    updateSubject,
    deleteSubject,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    addSummary,
    updateSummary,
    deleteSummary,
    addAttempt,
    addFlashcards,
    reviewFlashcard,
    deleteFlashcard,
    addTask,
    updateTaskStatus,
    deleteTask,
    addFocusSession,
    appendTutorMessages,
    clearTutorHistory,
    updateSettings,
    exportBackup,
    importBackup,
    restoreSeed,
  };
}

export type StudyStore = ReturnType<typeof useStudyStore>;
