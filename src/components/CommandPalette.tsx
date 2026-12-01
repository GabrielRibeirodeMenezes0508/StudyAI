import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  BrainCircuit,
  CalendarCheck2,
  CornerDownLeft,
  Globe,
  Layers,
  LayoutDashboard,
  MessageSquareMore,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { Material, View } from '../types/study';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  materials: Material[];
  onNavigate: (view: View, materialId?: string) => void;
  onQuickNewMaterial: () => void;
  onToggleTheme: () => void;
  onTogglePomodoro: () => void;
  pomodoroRunning: boolean;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  sub?: string;
  icon: typeof Search;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  materials,
  onNavigate,
  onQuickNewMaterial,
  onToggleTheme,
  onTogglePomodoro,
  pomodoroRunning,
}: CommandPaletteProps) {
  const { tx, toggleLang, lang } = useI18n();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const gActions = tx('Ações Rápidas', 'Quick Actions');
    const gNav = tx('Navegação', 'Navigation');
    const gMat = tx('Estudar Material', 'Study Material');

    const base: PaletteItem[] = [
      {
        id: 'act-new-mat',
        group: gActions,
        label: tx('Criar Novo Material de Estudo', 'Create New Study Material'),
        sub: tx('Adicionar texto ou importar .txt/.md', 'Type notes or import .txt/.md'),
        icon: Plus,
        action: () => {
          onQuickNewMaterial();
          onClose();
        },
      },
      {
        id: 'act-lang',
        group: gActions,
        label:
          lang === 'pt-BR'
            ? 'Switch Language to English (US)'
            : 'Mudar Idioma para Português (Brasil)',
        icon: Globe,
        action: () => {
          toggleLang();
          onClose();
        },
      },
      {
        id: 'act-pomo',
        group: gActions,
        label: pomodoroRunning
          ? tx('Pausar Timer Pomodoro', 'Pause Pomodoro Timer')
          : tx('Iniciar Timer Pomodoro (Foco)', 'Start Pomodoro Timer (Focus)'),
        icon: Timer,
        action: () => {
          onTogglePomodoro();
          onClose();
        },
      },
      {
        id: 'act-theme',
        group: gActions,
        label: tx('Alternar Tema Claro / Escuro', 'Toggle Light / Dark Theme'),
        icon: Moon,
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'nav-dash',
        group: gNav,
        label: tx('Ir para Visão Geral (Dashboard)', 'Go to Dashboard'),
        icon: LayoutDashboard,
        action: () => {
          onNavigate('dashboard');
          onClose();
        },
      },
      {
        id: 'nav-mat',
        group: gNav,
        label: tx('Ir para Biblioteca de Materiais', 'Go to Materials Library'),
        icon: BookOpen,
        action: () => {
          onNavigate('materials');
          onClose();
        },
      },
      {
        id: 'nav-sum',
        group: gNav,
        label: tx('Ir para Gerador de Resumos IA', 'Go to AI Summary Generator'),
        icon: Sparkles,
        action: () => {
          onNavigate('summaries');
          onClose();
        },
      },
      {
        id: 'nav-quiz',
        group: gNav,
        label: tx('Ir para Exercícios & Simulados', 'Go to Quizzes & Practice'),
        icon: BrainCircuit,
        action: () => {
          onNavigate('exercises');
          onClose();
        },
      },
      {
        id: 'nav-fc',
        group: gNav,
        label: tx('Ir para Flashcards (Repetição Espaçada)', 'Go to Flashcards (SM-2)'),
        icon: Layers,
        action: () => {
          onNavigate('flashcards');
          onClose();
        },
      },
      {
        id: 'nav-tutor',
        group: gNav,
        label: tx('Conversar com Tutor IA Socrático', 'Chat with Socratic AI Tutor'),
        icon: MessageSquareMore,
        action: () => {
          onNavigate('tutor');
          onClose();
        },
      },
      {
        id: 'nav-pomo',
        group: gNav,
        label: tx('Abrir Timer Pomodoro & Foco', 'Open Pomodoro & Focus Timer'),
        icon: Timer,
        action: () => {
          onNavigate('pomodoro');
          onClose();
        },
      },
      {
        id: 'nav-plan',
        group: gNav,
        label: tx('Abrir Planejador Kanban de Metas', 'Open Kanban Study Planner'),
        icon: CalendarCheck2,
        action: () => {
          onNavigate('planner');
          onClose();
        },
      },
      {
        id: 'nav-set',
        group: gNav,
        label: tx('Abrir Configurações & Backup', 'Open Settings & Backup'),
        icon: Settings,
        action: () => {
          onNavigate('settings');
          onClose();
        },
      },
    ];

    const matItems: PaletteItem[] = materials.map((m) => ({
      id: `mat-${m.id}`,
      group: gMat,
      label: m.title,
      sub: `${tx('Abrir no Tutor IA', 'Open in AI Tutor')} · ${m.tags.join(', ')}`,
      icon: BookOpen,
      action: () => {
        onNavigate('tutor', m.id);
        onClose();
      },
    }));

    const all = [...base, ...matItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.sub && item.sub.toLowerCase().includes(q)),
    );
  }, [
    lang,
    materials,
    onClose,
    onNavigate,
    onQuickNewMaterial,
    onTogglePomodoro,
    onToggleTheme,
    pomodoroRunning,
    query,
    toggleLang,
    tx,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-indigo-500" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tx(
              'Digite um comando, tela ou título de material...',
              'Type a command, view, or material title...',
            )}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-800">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              {tx('Nenhum comando ou material encontrado.', 'No command or material found.')}
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.action}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 opacity-80" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{item.label}</div>
                      {item.sub && (
                        <div className="truncate text-[11px] opacity-70">{item.sub}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider opacity-50">
                      {item.group}
                    </span>
                    {active && <CornerDownLeft className="h-3.5 w-3.5 opacity-70" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
