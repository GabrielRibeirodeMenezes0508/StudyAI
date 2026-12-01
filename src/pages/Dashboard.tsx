import { useMemo } from 'react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Clock,
  Flame,
  Layers,
  MessageSquareMore,
  Plus,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import { SubjectIcon } from '../components/SubjectIcon';
import { useI18n } from '../i18n/I18nContext';
import type { StudyStore } from '../hooks/useStudyStore';
import type { User, View } from '../types/study';

interface DashboardProps {
  user: User;
  store: StudyStore;
  onNavigate: (view: View, materialId?: string) => void;
  onQuickNewMaterial: () => void;
}

export function Dashboard({ user, store, onNavigate, onQuickNewMaterial }: DashboardProps) {
  const { tx, locale, weekdaysShort } = useI18n();
  const { state, stats } = store;
  const firstName = user.name.trim().split(/\s+/)[0] || tx('Estudante', 'Student');

  const recentMaterials = useMemo(() => {
    return [...state.materials]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 4);
  }, [state.materials]);

  const dailySeries = useMemo(() => {
    const days: Array<{ label: string; key: string; count: number }> = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const mats = state.materials.filter((m) => m.updatedAt.slice(0, 10) === key).length;
      const sums = state.summaries.filter((s) => s.createdAt.slice(0, 10) === key).length;
      const atts = state.attempts.filter((a) => a.date.slice(0, 10) === key).length;
      const focs = state.focusSessions.filter((f) => f.completedAt.slice(0, 10) === key).length;
      days.push({
        label: weekdaysShort[d.getDay()],
        key,
        count: mats + sums + atts + focs,
      });
    }
    const max = Math.max(1, ...days.map((d) => d.count));
    const totalWeek = days.reduce((acc, d) => acc + d.count, 0);
    const goal = 12;
    const pct = Math.min(100, Math.round((totalWeek / goal) * 100));
    return { days, max, totalWeek, goal, pct };
  }, [state.materials, state.summaries, state.attempts, state.focusSessions, weekdaysShort]);

  const metricCards = [
    {
      label: tx('Materiais Salvos', 'Saved Materials'),
      value: stats.totalMaterials,
      sub: `${state.subjects.length} ${tx('matérias ativas', 'active subjects')}`,
      icon: BookOpen,
      accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
    },
    {
      label: tx('Resumos Gerados', 'Generated Summaries'),
      value: stats.totalSummaries,
      sub: tx('Sínteses estruturadas', 'Structured syntheses'),
      icon: Sparkles,
      accent: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300',
    },
    {
      label: tx('Exercícios Respondidos', 'Questions Answered'),
      value: stats.totalAnswered,
      sub: `${state.attempts.length} ${tx('simulados feitos', 'quizzes completed')}`,
      icon: BrainCircuit,
      accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    },
    {
      label: tx('Taxa Média de Acerto', 'Average Accuracy'),
      value: `${stats.avgAccuracy}%`,
      sub: `${stats.totalCorrect} ${tx('acertos acumulados', 'correct answers')}`,
      icon: Target,
      accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {tx(`Bom estudo hoje, ${firstName}!`, `Happy studying today, ${firstName}!`)}
            </h1>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {user.studyGoal}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tx(
              'Acompanhe sua evolução, revise flashcards espaçados e pratique com inteligência artificial.',
              'Track your progress, review spaced flashcards, and practice with AI.',
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onQuickNewMaterial}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            {tx('Novo Material', 'New Material')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('summaries')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Sparkles className="h-4 w-4 text-purple-500" />
            {tx('Gerar Resumo', 'Generate Summary')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('exercises')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <BrainCircuit className="h-4 w-4 text-emerald-500" />
            {tx('Praticar Exercícios', 'Practice Quiz')}
          </button>
        </div>
      </div>

      {/* Gamificação */}
      <div className="grid gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 p-5 text-white shadow-soft sm:grid-cols-4">
        <div className="sm:col-span-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-100">
            <Award className="h-4 w-4 text-amber-300" />
            {tx('Nível', 'Level')} {stats.level} — {stats.levelTitle}
          </div>
          <div className="mt-1 text-lg font-extrabold">
            {stats.totalXp} {tx('XP Acumulados', 'Total XP')}
          </div>
          <div className="mt-2 h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-amber-300 transition-all duration-500"
              style={{ width: `${stats.levelProgressPct}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-indigo-100">
            {tx(
              `Faltam ${stats.xpPerLevel - stats.xpInLevel} XP para o Nível ${stats.level + 1}`,
              `${stats.xpPerLevel - stats.xpInLevel} XP until Level ${stats.level + 1}`,
            )}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm sm:flex-col sm:items-start">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-100">
            <Flame className="h-4 w-4 text-amber-300" />
            {tx('Ofensiva & Foco', 'Streak & Focus')}
          </span>
          <div className="text-right sm:text-left">
            <div className="text-base font-bold">
              {stats.streakDays} {tx('dias seguidos', 'day streak')}
            </div>
            <div className="text-[11px] text-indigo-100">
              <Timer className="mr-1 inline h-3 w-3" />
              {stats.totalFocusMinutes} {tx('min focados', 'min focused')}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm sm:flex-col sm:items-start">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-100">
            <Layers className="h-4 w-4 text-emerald-300" />
            {tx('Flashcards Hoje', 'Flashcards Today')}
          </span>
          <div className="flex items-center gap-2 sm:w-full sm:justify-between">
            <span className="text-base font-bold">
              {stats.dueFlashcardsCount} {tx('pendentes', 'due')}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50"
            >
              {tx('Revisar', 'Review')}
            </button>
          </div>
        </div>
      </div>

      {/* Cards de Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </div>
              <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">{card.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-indigo-500" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {tx('Progresso Semanal', 'Weekly Progress')}
                </h2>
              </div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {dailySeries.pct}%
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tx(
                `${dailySeries.totalWeek} de ${dailySeries.goal} atividades na semana`,
                `${dailySeries.totalWeek} of ${dailySeries.goal} weekly activities`,
              )}
            </p>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-500"
                style={{ width: `${dailySeries.pct}%` }}
              />
            </div>

            <div className="mt-6 grid grid-cols-7 items-end gap-2 pt-2" style={{ height: 112 }}>
              {dailySeries.days.map((d) => {
                const heightPct = Math.max(12, Math.round((d.count / dailySeries.max) * 100));
                return (
                  <div key={d.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                    <span className="text-[10px] font-semibold text-slate-400">{d.count}</span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          d.count > 0
                            ? 'bg-indigo-500 dark:bg-indigo-400'
                            : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Conquistas', 'Achievements')} ({stats.achievements.filter((a) => a.unlocked).length}/
              {stats.achievements.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {stats.achievements.map((ach) => (
                <span
                  key={ach.id}
                  title={ach.description}
                  className={`rounded-lg px-2 py-1 text-[10px] font-semibold ${
                    ach.unlocked
                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                      : 'bg-slate-100 text-slate-400 opacity-60 dark:bg-slate-800'
                  }`}
                >
                  {ach.unlocked ? '★ ' : '○ '}
                  {ach.title}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Estudados Recentemente */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {tx('Estudados Recentemente', 'Recently Studied')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {tx('Ver biblioteca', 'Open library')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentMaterials.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {tx('Nenhum material cadastrado ainda.', 'No study materials saved yet.')}
              </p>
              <button
                type="button"
                onClick={onQuickNewMaterial}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                {tx('Criar primeiro material', 'Create first material')}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentMaterials.map((mat) => {
                const subj = state.subjects.find((s) => s.id === mat.subjectId);
                return (
                  <div
                    key={mat.id}
                    className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {subj && (
                          <span
                            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
                            style={{
                              backgroundColor: `${subj.color}18`,
                              color: subj.color,
                            }}
                          >
                            <SubjectIcon name={subj.icon} className="h-3 w-3" />
                            {subj.name}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">
                          {new Date(mat.updatedAt).toLocaleDateString(locale)}
                        </span>
                      </div>
                      <h3 className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {mat.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {mat.content}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('tutor', mat.id)}
                        title={tx('Conversar com Tutor IA', 'Chat with AI Tutor')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <MessageSquareMore className="h-3.5 w-3.5 text-indigo-500" />
                        {tx('Tutor', 'Tutor')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('summaries', mat.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {tx('Resumir', 'Summarize')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('exercises', mat.id)}
                        className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                      >
                        {tx('Praticar', 'Quiz')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
