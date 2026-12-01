import {
  Award,
  BookOpen,
  BrainCircuit,
  CalendarCheck2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareMore,
  Moon,
  Pause,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { AiMode, Theme, User, View } from '../types/study';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  currentView: View;
  onNavigate: (view: View) => void;
  onOpenCommandPalette: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  theme: Theme;
  onToggleTheme: () => void;
  aiMode: AiMode;
  counts: {
    materials: number;
    summaries: number;
    dueFlashcards: number;
    pendingTasks: number;
  };
  gamification: {
    level: number;
    levelTitle: string;
    totalXp: number;
    levelProgressPct: number;
  };
  pomodoroStatus: {
    running: boolean;
    formattedTime: string;
    onPause: () => void;
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Sidebar({
  user,
  onLogout,
  currentView,
  onNavigate,
  onOpenCommandPalette,
  mobileOpen,
  setMobileOpen,
  theme,
  onToggleTheme,
  aiMode,
  counts,
  gamification,
  pomodoroStatus,
}: SidebarProps) {
  const { tx } = useI18n();

  const navItems: Array<{ id: View; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: tx('Visão Geral', 'Dashboard'), icon: LayoutDashboard },
    { id: 'materials', label: tx('Biblioteca', 'Library'), icon: BookOpen },
    { id: 'summaries', label: tx('Resumos com IA', 'AI Summaries'), icon: Sparkles },
    { id: 'exercises', label: tx('Exercícios & Quiz', 'Quizzes & Practice'), icon: BrainCircuit },
    { id: 'flashcards', label: 'Flashcards (SM-2)', icon: Layers },
    { id: 'tutor', label: tx('Tutor Socrático', 'Socratic AI Tutor'), icon: MessageSquareMore },
    { id: 'pomodoro', label: tx('Pomodoro & Foco', 'Pomodoro & Focus'), icon: Timer },
    { id: 'planner', label: tx('Planejador Kanban', 'Kanban Planner'), icon: CalendarCheck2 },
    { id: 'settings', label: tx('Configurações', 'Settings'), icon: SettingsIcon },
  ];

  const handleSelect = (view: View) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  const getBadge = (id: View): number | null => {
    if (id === 'materials') return counts.materials;
    if (id === 'summaries') return counts.summaries;
    if (id === 'flashcards' && counts.dueFlashcards > 0) return counts.dueFlashcards;
    if (id === 'planner' && counts.pendingTasks > 0) return counts.pendingTasks;
    return null;
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto">
      <div>
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                StudyAI
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {tx('Assistente Pro', 'Study Assistant')} ·{' '}
                <span className="text-indigo-600 dark:text-indigo-400">
                  {aiMode === 'gemini' ? 'Gemini' : tx('Demo IA', 'Demo AI')}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label={tx('Fechar menu', 'Close menu')}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3.5 pb-3">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 transition hover:border-indigo-300 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              {tx('Busca rápida...', 'Quick search...')}
            </span>
            <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold dark:border-slate-700 dark:bg-slate-900">
              Ctrl K
            </kbd>
          </button>
        </div>

        {pomodoroStatus.running && (
          <div className="mx-3.5 mb-3 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs dark:border-indigo-500/30 dark:bg-indigo-500/15">
            <button
              type="button"
              onClick={() => handleSelect('pomodoro')}
              className="flex items-center gap-2 font-semibold text-indigo-700 dark:text-indigo-200"
            >
              <span className="h-2 w-2 animate-ping rounded-full bg-indigo-600 dark:bg-indigo-400" />
              {tx('Foco:', 'Focus:')} <span className="font-mono">{pomodoroStatus.formattedTime}</span>
            </button>
            <button
              type="button"
              onClick={pomodoroStatus.onPause}
              title={tx('Pausar Pomodoro', 'Pause Pomodoro')}
              className="rounded p-1 text-indigo-700 hover:bg-indigo-100 dark:text-indigo-200 dark:hover:bg-indigo-500/30"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <nav className="space-y-0.5 px-3" aria-label={tx('Navegação principal', 'Main navigation')}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            const badge = getBadge(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                    }`}
                  />
                  {item.label}
                </span>
                {badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.id === 'flashcards'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                        : active
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-slate-200 p-3.5 dark:border-slate-800">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
              <Award className="h-3.5 w-3.5 text-amber-500" />
              {tx('Nível', 'Level')} {gamification.level}
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {gamification.totalXp} XP
            </span>
          </div>
          <div className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
            {gamification.levelTitle}
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
              style={{ width: `${gamification.levelProgressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={onToggleTheme}
            title={tx('Alternar tema', 'Toggle theme')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="truncate text-[11px]">
              {theme === 'dark' ? tx('Claro', 'Light') : tx('Escuro', 'Dark')}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2 dark:bg-slate-800/70">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {user.name}
              </div>
              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title={tx('Sair da conta', 'Sign out')}
            aria-label={tx('Sair da conta', 'Sign out')}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={tx('Abrir menu', 'Open menu')}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-slate-900 dark:text-white">StudyAI</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label={tx('Busca rápida', 'Quick search')}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={tx('Alternar tema', 'Toggle theme')}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label={tx('Sair da conta', 'Sign out')}
            className="rounded-lg p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-72 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}

      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-20 md:block md:w-64 md:border-r md:border-slate-200 md:bg-white dark:md:border-slate-800 dark:md:bg-slate-900">
        {navContent}
      </aside>
    </>
  );
}
